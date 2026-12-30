import type { CartItem, CartTotals } from './cart.types'
import type { ID, ISODateString } from './common.types'

export const ORDER_TYPES = ['dine-in', 'takeaway', 'delivery'] as const
export type OrderType = (typeof ORDER_TYPES)[number]

export const PAYMENT_METHODS = [
  'upi',
  'google-pay',
  'phonepe',
  'paytm',
  'debit-card',
  'credit-card',
  'net-banking',
  'wallet',
  'cod',
  'pay-at-store',
] as const
export type PaymentMethod = (typeof PAYMENT_METHODS)[number]

/**
 * - `paid`: confirmed by the real gateway + backend signature verification.
 * - `test-paid`: simulated in test mode, no money moved.
 * - `pay-on-fulfilment`: cash on delivery / pay at store.
 */
export type PaymentStatus = 'pending' | 'processing' | 'paid' | 'test-paid' | 'failed' | 'pay-on-fulfilment'

export const ORDER_STATUSES = ['placed', 'payment-confirmed', 'preparing', 'ready', 'completed', 'cancelled'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface DineInDetails {
  type: 'dine-in'
  customerName: string
  tableNumber: number
  servingTime: string
  specialInstructions: string
}

export interface TakeawayDetails {
  type: 'takeaway'
  customerName: string
  mobile: string
  email: string
  pickupTime: string
  estimatedPrepMinutes: number
  specialInstructions: string
}

export interface DeliveryAddress {
  line1: string
  line2: string
  landmark: string
  city: string
  pincode: string
}

export interface DeliveryDetails {
  type: 'delivery'
  customerName: string
  mobile: string
  address: DeliveryAddress
  deliveryInstructions: string
  preferredTime: string
  deliveryCharge: number
}

export type OrderDetails = DineInDetails | TakeawayDetails | DeliveryDetails

export interface OrderStatusEvent {
  status: OrderStatus
  at: ISODateString
  note?: string
}

export interface CoffeeOrder {
  id: ID
  customerId: ID
  customerName: string
  items: CartItem[]
  orderType: OrderType
  details: OrderDetails
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  paymentReference: string | null
  isTestPayment: boolean
  status: OrderStatus
  timeline: OrderStatusEvent[]
  pricing: CartTotals
  couponCode: string | null
  estimatedMinutes: number
  createdAt: ISODateString
  updatedAt: ISODateString
}

export interface CreateOrderPayload {
  items: CartItem[]
  orderType: OrderType
  details: OrderDetails
  paymentMethod: PaymentMethod
  couponCode: string | null
}

export interface UpdateOrderStatusPayload {
  orderId: ID
  status: OrderStatus
  note?: string
}
