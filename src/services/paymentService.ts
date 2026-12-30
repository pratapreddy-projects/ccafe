import { env } from '@/config/env'
import { BRAND } from '@/constants/brand'
import { isOnlinePaymentMethod } from '@/constants/payment'
import type { ApiResponse } from '@/types/common.types'
import type { CoffeeOrder, PaymentMethod } from '@/types/order.types'
import type {
  GatewayConfirmation,
  PaymentIntent,
  PaymentMode,
  PaymentPrefill,
  PaymentResult,
  TestPaymentOutcome,
} from '@/types/payment.types'
import { AppError } from '@/utils/errors'
import { generateId } from '@/utils/id'
import { api, unwrap } from './api'
import { loadScript } from './googleAuth'
import { mockDelay, writeDb } from './mock/mockDb'
import { requireUser } from './mock/mockSession'

export const PAYMENT_CANCELLED_MESSAGE = 'Payment was cancelled.'

const RAZORPAY_CHECKOUT_SRC = 'https://checkout.razorpay.com/v1/checkout.js'

const RAZORPAY_METHOD_HINT: Partial<Record<PaymentMethod, string>> = {
  upi: 'upi',
  'google-pay': 'upi',
  phonepe: 'upi',
  paytm: 'wallet',
  'debit-card': 'card',
  'credit-card': 'card',
  'net-banking': 'netbanking',
  wallet: 'wallet',
}

/** Contract every gateway adapter implements. */
export interface PaymentGateway {
  readonly mode: PaymentMode
  createIntent(order: CoffeeOrder): Promise<PaymentIntent>
}

const assertPayable = (order: CoffeeOrder): void => {
  if (!isOnlinePaymentMethod(order.paymentMethod)) throw new AppError('This order is paid at fulfilment.', 422)
  if (order.status === 'cancelled') throw new AppError('This order was cancelled.', 409)
  if (order.paymentStatus === 'paid' || order.paymentStatus === 'test-paid') throw new AppError('This order is already paid.', 409)
}

/** Test mode: simulates a gateway end-to-end without moving any money. */
const testGateway = {
  mode: 'test' as const,

  async createIntent(order: CoffeeOrder): Promise<PaymentIntent> {
    assertPayable(order)
    if (!env.isMockApi) {
      return api.post<ApiResponse<PaymentIntent>>('/payments/test/intent', { orderId: order.id }).then(unwrap)
    }
    await mockDelay(500)
    writeDb((db) => {
      const stored = db.orders.find((candidate) => candidate.id === order.id)
      if (stored) stored.paymentStatus = 'processing'
    })
    return {
      orderId: order.id,
      gatewayOrderId: generateId('test_order'),
      amount: Math.round(order.pricing.total * 100),
      currency: 'INR',
      method: order.paymentMethod,
      mode: 'test',
    }
  },

  async abandon(intent: PaymentIntent): Promise<void> {
    if (!env.isMockApi) return
    writeDb((db) => {
      const stored = db.orders.find((candidate) => candidate.id === intent.orderId)
      if (stored?.paymentStatus === 'processing') stored.paymentStatus = 'pending'
    })
  },

  async confirm(intent: PaymentIntent, outcome: TestPaymentOutcome): Promise<PaymentResult> {
    await mockDelay(900)
    if (!env.isMockApi) {
      return api.post<ApiResponse<PaymentResult>>('/payments/test/confirm', { gatewayOrderId: intent.gatewayOrderId, outcome }).then(unwrap)
    }
    const user = requireUser()
    return writeDb((db) => {
      const order = db.orders.find((candidate) => candidate.id === intent.orderId && candidate.customerId === user.id)
      if (!order) throw new AppError('Order not found.', 404)
      const now = new Date().toISOString()
      if (outcome === 'failure') {
        order.paymentStatus = 'failed'
        order.updatedAt = now
        return { orderId: order.id, status: 'failed', transactionId: null, isTest: true, message: 'The test payment was declined.' }
      }
      const transactionId = generateId('test_pay')
      order.paymentStatus = 'test-paid'
      order.paymentReference = transactionId
      order.isTestPayment = true
      if (order.status === 'placed') {
        order.status = 'payment-confirmed'
        order.timeline.push({ status: 'payment-confirmed', at: now, note: 'Test-mode payment (no money charged)' })
      }
      order.updatedAt = now
      return { orderId: order.id, status: 'test-paid', transactionId, isTest: true, message: 'Test payment captured. No real money was charged.' }
    })
  },
}

/** Live mode: Razorpay Checkout + mandatory server-side signature verification. */
const razorpayGateway = {
  mode: 'razorpay' as const,

  async createIntent(order: CoffeeOrder): Promise<PaymentIntent> {
    assertPayable(order)
    if (env.isMockApi) {
      throw new AppError('Razorpay payments need the backend API. Switch VITE_PAYMENT_MODE to "test" for the demo.', 501)
    }
    return api.post<ApiResponse<PaymentIntent>>('/payments/razorpay/order', { orderId: order.id }).then(unwrap)
  },

  async openCheckout(intent: PaymentIntent, prefill: PaymentPrefill): Promise<GatewayConfirmation> {
    if (!env.razorpayKeyId) throw new AppError('Razorpay key is not configured.', 500)
    await loadScript(RAZORPAY_CHECKOUT_SRC)
    const Razorpay = window.Razorpay
    if (!Razorpay) throw new AppError('Razorpay Checkout failed to load.', 503)

    return new Promise<GatewayConfirmation>((resolve, reject) => {
      const checkout = new Razorpay({
        key: env.razorpayKeyId,
        amount: intent.amount,
        currency: intent.currency,
        name: BRAND.fullName,
        description: `Order ${intent.orderId}`,
        order_id: intent.gatewayOrderId,
        prefill: { ...prefill, method: RAZORPAY_METHOD_HINT[intent.method] },
        theme: { color: '#2c1c13' },
        handler: (response) =>
          resolve({
            gatewayOrderId: response.razorpay_order_id,
            gatewayPaymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature,
          }),
        modal: { ondismiss: () => reject(new AppError(PAYMENT_CANCELLED_MESSAGE, 499, 'PAYMENT_CANCELLED')) },
      })
      checkout.on('payment.failed', (response) => reject(new AppError(response.error.description, 402, 'PAYMENT_FAILED')))
      checkout.open()
    })
  },

  /** The only path that can mark an order as `paid`. */
  verify(orderId: string, confirmation: GatewayConfirmation): Promise<PaymentResult> {
    return api.post<ApiResponse<PaymentResult>>('/payments/razorpay/verify', { orderId, ...confirmation }).then(unwrap)
  },
}

const gateways: Record<PaymentMode, PaymentGateway> = { test: testGateway, razorpay: razorpayGateway }

export const paymentService = {
  mode: env.paymentMode,
  isTestMode: env.paymentMode === 'test',

  createIntent(order: CoffeeOrder): Promise<PaymentIntent> {
    return gateways[env.paymentMode].createIntent(order)
  },

  confirmTestPayment(intent: PaymentIntent, outcome: TestPaymentOutcome): Promise<PaymentResult> {
    if (intent.mode !== 'test') throw new AppError('Test confirmation is only allowed in test mode.', 400)
    return testGateway.confirm(intent, outcome)
  },

  /** Releases a pending intent when the customer closes the payment sheet. */
  abandonPayment(intent: PaymentIntent): Promise<void> {
    return intent.mode === 'test' ? testGateway.abandon(intent) : Promise.resolve()
  },

  async payWithRazorpay(intent: PaymentIntent, prefill: PaymentPrefill): Promise<PaymentResult> {
    const confirmation = await razorpayGateway.openCheckout(intent, prefill)
    return razorpayGateway.verify(intent.orderId, confirmation)
  },
}
