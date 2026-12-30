import type { OrderType, PaymentMethod } from '@/types/order.types'
import type { PaymentMethodInfo } from '@/types/payment.types'

const ALL_TYPES: OrderType[] = ['dine-in', 'takeaway', 'delivery']

export const PAYMENT_METHOD_INFO: Record<PaymentMethod, PaymentMethodInfo> = {
  upi: { id: 'upi', label: 'UPI', description: 'Any UPI ID or QR', group: 'upi', isOnline: true, availableFor: ALL_TYPES },
  'google-pay': { id: 'google-pay', label: 'Google Pay', description: 'Pay via GPay UPI', group: 'upi', isOnline: true, availableFor: ALL_TYPES },
  phonepe: { id: 'phonepe', label: 'PhonePe', description: 'Pay via PhonePe UPI', group: 'upi', isOnline: true, availableFor: ALL_TYPES },
  paytm: { id: 'paytm', label: 'Paytm', description: 'Paytm UPI or wallet', group: 'upi', isOnline: true, availableFor: ALL_TYPES },
  'debit-card': { id: 'debit-card', label: 'Debit Card', description: 'Visa, Mastercard, RuPay', group: 'card', isOnline: true, availableFor: ALL_TYPES },
  'credit-card': { id: 'credit-card', label: 'Credit Card', description: 'Visa, Mastercard, Amex', group: 'card', isOnline: true, availableFor: ALL_TYPES },
  'net-banking': { id: 'net-banking', label: 'Net Banking', description: 'All major Indian banks', group: 'other', isOnline: true, availableFor: ALL_TYPES },
  wallet: { id: 'wallet', label: 'Wallet', description: 'Amazon Pay, Mobikwik & more', group: 'other', isOnline: true, availableFor: ALL_TYPES },
  cod: { id: 'cod', label: 'Cash on Delivery', description: 'Pay cash or UPI at your door', group: 'offline', isOnline: false, availableFor: ['delivery'] },
  'pay-at-store': { id: 'pay-at-store', label: 'Pay at Store', description: 'Pay at the counter', group: 'offline', isOnline: false, availableFor: ['dine-in', 'takeaway'] },
}

export const PAYMENT_GROUP_LABELS: Record<PaymentMethodInfo['group'], string> = {
  upi: 'UPI & Apps',
  card: 'Cards',
  other: 'Other online',
  offline: 'Pay later',
}

export const getPaymentMethodsFor = (orderType: OrderType): PaymentMethodInfo[] =>
  Object.values(PAYMENT_METHOD_INFO).filter((method) => method.availableFor.includes(orderType))

export const isOnlinePaymentMethod = (method: PaymentMethod): boolean => PAYMENT_METHOD_INFO[method].isOnline
