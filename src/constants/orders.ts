import type { OrderStatus, OrderType, PaymentStatus } from '@/types/order.types'

export interface OrderTypeInfo {
  id: OrderType
  label: string
  description: string
}

export const ORDER_TYPE_INFO: Record<OrderType, OrderTypeInfo> = {
  'dine-in': { id: 'dine-in', label: 'Dine-In', description: 'Served fresh at your table' },
  takeaway: { id: 'takeaway', label: 'Takeaway', description: 'Skip the queue, pick up in-store' },
  delivery: { id: 'delivery', label: 'Home Delivery', description: 'Delivered hot to your doorstep' },
}

/** The five customer-facing steps; `cancelled` is handled separately. */
export const ORDER_PROGRESS: readonly Exclude<OrderStatus, 'cancelled'>[] = [
  'placed',
  'payment-confirmed',
  'preparing',
  'ready',
  'completed',
]

/** Position of a status in the customer-facing progress (-1 for `cancelled`). */
export const getProgressIndex = (status: OrderStatus): number => ORDER_PROGRESS.findIndex((step) => step === status)

export const getOrderStatusLabel = (status: OrderStatus, orderType: OrderType): string => {
  switch (status) {
    case 'placed':
      return 'Order Placed'
    case 'payment-confirmed':
      return 'Payment Confirmed'
    case 'preparing':
      return 'Preparing Coffee'
    case 'ready':
      if (orderType === 'delivery') return 'Out for Delivery'
      return orderType === 'dine-in' ? 'Ready to Serve' : 'Ready for Pickup'
    case 'completed':
      return orderType === 'delivery' ? 'Delivered' : 'Completed'
    case 'cancelled':
      return 'Cancelled'
  }
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Awaiting payment',
  processing: 'Processing',
  paid: 'Paid',
  'test-paid': 'Paid (test mode)',
  failed: 'Payment failed',
  'pay-on-fulfilment': 'Pay on fulfilment',
}

export const ESTIMATED_MINUTES: Record<OrderType, number> = {
  'dine-in': 12,
  takeaway: 15,
  delivery: 40,
}

export const MAX_TABLE_NUMBER = 30
