import { Badge, type BadgeTone } from '@/components/common/Badge'
import { getOrderStatusLabel, PAYMENT_STATUS_LABELS } from '@/constants/orders'
import type { OrderStatus, OrderType, PaymentStatus } from '@/types/order.types'

const ORDER_TONES: Record<OrderStatus, BadgeTone> = {
  placed: 'blue',
  'payment-confirmed': 'blue',
  preparing: 'amber',
  ready: 'gold',
  completed: 'green',
  cancelled: 'red',
}

const PAYMENT_TONES: Record<PaymentStatus, BadgeTone> = {
  pending: 'amber',
  processing: 'amber',
  paid: 'green',
  'test-paid': 'green',
  failed: 'red',
  'pay-on-fulfilment': 'neutral',
}

export function OrderStatusBadge({ status, orderType }: { status: OrderStatus; orderType: OrderType }) {
  return <Badge tone={ORDER_TONES[status]}>{getOrderStatusLabel(status, orderType)}</Badge>
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return <Badge tone={PAYMENT_TONES[status]}>{PAYMENT_STATUS_LABELS[status]}</Badge>
}
