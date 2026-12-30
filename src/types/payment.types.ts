import type { ID } from './common.types'
import type { OrderType, PaymentMethod, PaymentStatus } from './order.types'

export type PaymentMode = 'test' | 'razorpay'

export type PaymentMethodGroup = 'upi' | 'card' | 'other' | 'offline'

export interface PaymentMethodInfo {
  id: PaymentMethod
  label: string
  description: string
  group: PaymentMethodGroup
  isOnline: boolean
  availableFor: OrderType[]
}

export type PaymentFlowStatus =
  | 'idle'
  | 'creating-intent'
  | 'awaiting-customer'
  | 'verifying'
  | 'succeeded'
  | 'failed'
  | 'cancelled'

/** Payment order created by the backend before opening the gateway. */
export interface PaymentIntent {
  orderId: ID
  gatewayOrderId: string
  /** Amount in the smallest currency unit (paise). */
  amount: number
  currency: 'INR'
  method: PaymentMethod
  mode: PaymentMode
}

/** Values returned by Razorpay Checkout on success; must be verified server-side. */
export interface GatewayConfirmation {
  gatewayOrderId: string
  gatewayPaymentId: string
  signature: string
}

export interface PaymentResult {
  orderId: ID
  status: PaymentStatus
  transactionId: string | null
  isTest: boolean
  message: string
}

export type TestPaymentOutcome = 'success' | 'failure'

export interface PaymentPrefill {
  name: string
  email: string
  contact: string
}
