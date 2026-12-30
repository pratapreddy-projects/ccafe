import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/common/SmartImage'
import { ORDER_TYPE_INFO } from '@/constants/orders'
import type { CoffeeOrder } from '@/types/order.types'
import { formatCurrency, formatDateTime, shortOrderId } from '@/utils/format'
import { OrderStatusBadge, PaymentStatusBadge } from './StatusBadges'

export function OrderCard({ order }: { order: CoffeeOrder }) {
  const itemCount = order.items.reduce((sum, item) => sum + item.quantity, 0)
  return (
    <Link
      to={`/orders/${order.id}`}
      className="group card-luxe flex flex-col gap-4 p-5 transition hover:-translate-y-0.5 hover:shadow-luxe sm:flex-row sm:items-center"
    >
      <div className="flex -space-x-4">
        {order.items.slice(0, 3).map((item) => (
          <SmartImage
            key={item.id}
            src={item.image}
            alt=""
            wrapperClassName="h-16 w-16 rounded-2xl border-2 border-cream-50"
            sizes="80px"
          />
        ))}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-display text-lg font-semibold">{shortOrderId(order.id)}</p>
          <OrderStatusBadge status={order.status} orderType={order.orderType} />
          <PaymentStatusBadge status={order.paymentStatus} />
        </div>
        <p className="mt-1 truncate text-sm text-espresso-500">
          {ORDER_TYPE_INFO[order.orderType].label} · {itemCount} item{itemCount === 1 ? '' : 's'} · {formatDateTime(order.createdAt)}
        </p>
        <p className="mt-1 truncate text-xs text-espresso-400">{order.items.map((item) => item.name).join(', ')}</p>
      </div>
      <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
        <p className="font-display text-xl font-semibold">{formatCurrency(order.pricing.total)}</p>
        <span className="inline-flex items-center gap-1 text-sm font-medium text-caramel-600">
          Track order <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
