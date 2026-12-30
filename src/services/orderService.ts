import { env } from '@/config/env'
import { ESTIMATED_MINUTES, ORDER_PROGRESS } from '@/constants/orders'
import { isOnlinePaymentMethod, PAYMENT_METHOD_INFO } from '@/constants/payment'
import type { AppliedCoupon, CartItem } from '@/types/cart.types'
import type { ApiResponse } from '@/types/common.types'
import type { CoffeeOrder, CreateOrderPayload, OrderStatus, UpdateOrderStatusPayload } from '@/types/order.types'
import { AppError } from '@/utils/errors'
import { generateId } from '@/utils/id'
import { calculateCartTotals, createCartItem, estimatePrepMinutes } from '@/utils/pricing'
import { api, unwrap } from './api'
import { assertCouponUsable } from './couponService'
import { mockDelay, readDb, writeDb } from './mock/mockDb'
import { requireAdmin, requireUser } from './mock/mockSession'

const CANCELLABLE: OrderStatus[] = ['placed', 'payment-confirmed']

const mockOrders = {
  async create(payload: CreateOrderPayload): Promise<CoffeeOrder> {
    await mockDelay(700)
    const user = requireUser()
    if (payload.items.length === 0) throw new AppError('Your cart is empty.', 422)
    if (!PAYMENT_METHOD_INFO[payload.paymentMethod].availableFor.includes(payload.orderType)) {
      throw new AppError('This payment method is not available for the selected order type.', 422)
    }

    return writeDb((db) => {
      // Never trust client prices: rebuild every line from the catalogue.
      const items: CartItem[] = payload.items.map((item) => {
        const product = db.products.find((candidate) => candidate.id === item.productId)
        if (!product) throw new AppError(`"${item.name}" is no longer on the menu.`, 422)
        if (!product.isAvailable) throw new AppError(`"${product.name}" is currently unavailable.`, 422)
        if (!product.sizes.includes(item.size)) throw new AppError(`Invalid size selected for "${product.name}".`, 422)
        return createCartItem(product, item, Math.max(1, Math.min(20, Math.floor(item.quantity))))
      })

      const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
      let coupon: AppliedCoupon | null = null
      if (payload.couponCode) {
        const record = assertCouponUsable(db.coupons.find((candidate) => candidate.code === payload.couponCode), subtotal)
        record.usedCount += 1
        coupon = record
      }
      const pricing = calculateCartTotals(items, coupon, payload.orderType)
      const now = new Date().toISOString()
      const details =
        payload.details.type === 'delivery'
          ? { ...payload.details, deliveryCharge: pricing.deliveryCharge }
          : payload.details.type === 'takeaway'
            ? { ...payload.details, estimatedPrepMinutes: estimatePrepMinutes(items) }
            : payload.details

      const order: CoffeeOrder = {
        id: generateId('ord'),
        customerId: user.id,
        customerName: payload.details.customerName,
        items,
        orderType: payload.orderType,
        details,
        paymentMethod: payload.paymentMethod,
        paymentStatus: isOnlinePaymentMethod(payload.paymentMethod) ? 'pending' : 'pay-on-fulfilment',
        paymentReference: null,
        isTestPayment: false,
        status: 'placed',
        timeline: [{ status: 'placed', at: now }],
        pricing,
        couponCode: coupon?.code ?? null,
        estimatedMinutes: payload.orderType === 'takeaway' ? estimatePrepMinutes(items) : ESTIMATED_MINUTES[payload.orderType],
        createdAt: now,
        updatedAt: now,
      }
      db.orders.unshift(order)
      return order
    })
  },

  async listMine(): Promise<CoffeeOrder[]> {
    await mockDelay(350)
    const user = requireUser()
    return readDb((db) => db.orders.filter((order) => order.customerId === user.id))
  },

  async get(orderId: string): Promise<CoffeeOrder> {
    await mockDelay(250)
    const user = requireUser()
    const order = readDb((db) => db.orders.find((candidate) => candidate.id === orderId))
    if (!order || (order.customerId !== user.id && user.role !== 'admin')) throw new AppError('Order not found.', 404)
    return order
  },

  async cancel(orderId: string): Promise<CoffeeOrder> {
    await mockDelay()
    const user = requireUser()
    return writeDb((db) => {
      const order = db.orders.find((candidate) => candidate.id === orderId && candidate.customerId === user.id)
      if (!order) throw new AppError('Order not found.', 404)
      if (!CANCELLABLE.includes(order.status)) throw new AppError('This order is already being prepared and can no longer be cancelled.', 409)
      const now = new Date().toISOString()
      const refundNote = order.paymentStatus === 'paid' || order.paymentStatus === 'test-paid' ? 'Refund initiated to original payment method' : undefined
      order.status = 'cancelled'
      order.timeline.push({ status: 'cancelled', at: now, note: refundNote ?? 'Cancelled by customer' })
      order.updatedAt = now
      return order
    })
  },

  async listAll(): Promise<CoffeeOrder[]> {
    await mockDelay(400)
    requireAdmin()
    return readDb((db) => db.orders)
  },

  async updateStatus({ orderId, status, note }: UpdateOrderStatusPayload): Promise<CoffeeOrder> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const order = db.orders.find((candidate) => candidate.id === orderId)
      if (!order) throw new AppError('Order not found.', 404)
      if (order.status === 'cancelled' || order.status === 'completed') {
        throw new AppError('Completed or cancelled orders cannot be changed.', 409)
      }
      if (status !== 'cancelled') {
        const currentIndex = ORDER_PROGRESS.indexOf(order.status)
        const nextIndex = ORDER_PROGRESS.indexOf(status)
        if (nextIndex <= currentIndex) throw new AppError('Orders can only move forward through the workflow.', 409)
      }
      const now = new Date().toISOString()
      order.status = status
      order.timeline.push({ status, at: now, note })
      if (status === 'completed' && order.paymentStatus === 'pay-on-fulfilment') order.paymentStatus = 'paid'
      order.updatedAt = now
      return order
    })
  },
}

export const orderService = {
  createOrder(payload: CreateOrderPayload): Promise<CoffeeOrder> {
    if (env.isMockApi) return mockOrders.create(payload)
    return api.post<ApiResponse<CoffeeOrder>>('/orders', payload).then(unwrap)
  },
  getMyOrders(): Promise<CoffeeOrder[]> {
    if (env.isMockApi) return mockOrders.listMine()
    return api.get<ApiResponse<CoffeeOrder[]>>('/orders/me').then(unwrap)
  },
  getOrderById(orderId: string): Promise<CoffeeOrder> {
    if (env.isMockApi) return mockOrders.get(orderId)
    return api.get<ApiResponse<CoffeeOrder>>(`/orders/${encodeURIComponent(orderId)}`).then(unwrap)
  },
  cancelOrder(orderId: string): Promise<CoffeeOrder> {
    if (env.isMockApi) return mockOrders.cancel(orderId)
    return api.post<ApiResponse<CoffeeOrder>>(`/orders/${encodeURIComponent(orderId)}/cancel`).then(unwrap)
  },
  getAllOrders(): Promise<CoffeeOrder[]> {
    if (env.isMockApi) return mockOrders.listAll()
    return api.get<ApiResponse<CoffeeOrder[]>>('/admin/orders').then(unwrap)
  },
  updateOrderStatus(payload: UpdateOrderStatusPayload): Promise<CoffeeOrder> {
    if (env.isMockApi) return mockOrders.updateStatus(payload)
    return api
      .patch<ApiResponse<CoffeeOrder>>(`/admin/orders/${encodeURIComponent(payload.orderId)}/status`, {
        status: payload.status,
        note: payload.note,
      })
      .then(unwrap)
  },
}
