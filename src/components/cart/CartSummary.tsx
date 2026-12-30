import type { ReactNode } from 'react'
import { FREE_DELIVERY_THRESHOLD, TAX_RATE } from '@/constants/pricing'
import type { CartTotals } from '@/types/cart.types'
import type { OrderType } from '@/types/order.types'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

function Row({ label, value, className }: { label: ReactNode; value: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center justify-between gap-4 text-sm', className)}>
      <dt className="text-espresso-500">{label}</dt>
      <dd className="font-medium text-espresso-800">{value}</dd>
    </div>
  )
}

interface CartSummaryProps {
  totals: CartTotals
  orderType: OrderType
  couponCode?: string | null
}

export function CartSummary({ totals, orderType, couponCode }: CartSummaryProps) {
  const remainingForFreeDelivery = FREE_DELIVERY_THRESHOLD - (totals.subtotal - totals.couponDiscount)
  return (
    <div className="space-y-4">
      <dl className="space-y-3">
        <Row label={`Subtotal (${totals.itemCount} item${totals.itemCount === 1 ? '' : 's'})`} value={formatCurrency(totals.subtotal)} />
        {totals.productSavings > 0 && (
          <Row label="Menu savings (included)" value={<span className="text-emerald-700">−{formatCurrency(totals.productSavings)}</span>} />
        )}
        {totals.couponDiscount > 0 && (
          <Row
            label={`Coupon${couponCode ? ` (${couponCode})` : ''}`}
            value={<span className="text-emerald-700">−{formatCurrency(totals.couponDiscount)}</span>}
          />
        )}
        <Row label={`GST (${Math.round(TAX_RATE * 100)}%)`} value={formatCurrency(totals.tax)} />
        {orderType === 'delivery' && (
          <Row
            label="Delivery charges"
            value={totals.deliveryCharge === 0 ? <span className="text-emerald-700">FREE</span> : formatCurrency(totals.deliveryCharge)}
          />
        )}
        <div className="border-t border-dashed border-beige-300 pt-4">
          <Row
            label={<span className="font-semibold text-espresso-900">Total payable</span>}
            value={<span className="font-display text-2xl font-semibold text-espresso-900">{formatCurrency(totals.total)}</span>}
          />
        </div>
      </dl>
      {orderType === 'delivery' && totals.deliveryCharge > 0 && remainingForFreeDelivery > 0 && (
        <p className="rounded-xl bg-beige-100 px-3 py-2 text-xs text-espresso-600">
          Add {formatCurrency(remainingForFreeDelivery)} more for <strong>free delivery</strong>.
        </p>
      )}
    </div>
  )
}
