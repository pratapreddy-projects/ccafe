import { Bike, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { ORDER_TYPE_INFO } from '@/constants/orders'
import { ORDER_TYPES, type OrderType } from '@/types/order.types'
import { cn } from '@/utils/cn'

const ICONS: Record<OrderType, LucideIcon> = {
  'dine-in': UtensilsCrossed,
  takeaway: ShoppingBag,
  delivery: Bike,
}

export function OrderTypeSelector({ value, onChange }: { value: OrderType; onChange: (type: OrderType) => void }) {
  return (
    <fieldset>
      <legend className="sr-only">How would you like your order?</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {ORDER_TYPES.map((type) => {
          const info = ORDER_TYPE_INFO[type]
          const Icon = ICONS[type]
          const selected = value === type
          return (
            <label
              key={type}
              className={cn(
                'relative flex cursor-pointer flex-col gap-3 rounded-3xl border-2 p-5 transition-all',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold-400',
                selected ? 'border-espresso-900 bg-espresso-900 text-cream-50 shadow-luxe' : 'border-beige-200 bg-cream-50 hover:border-espresso-300',
              )}
            >
              <input type="radio" name="orderType" value={type} checked={selected} onChange={() => onChange(type)} className="sr-only" />
              <span className={cn('grid h-12 w-12 place-items-center rounded-2xl', selected ? 'bg-gold-400 text-espresso-950' : 'bg-beige-100 text-caramel-600')}>
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block font-display text-xl font-semibold">{info.label}</span>
                <span className={cn('text-sm', selected ? 'text-cream-200/80' : 'text-espresso-500')}>{info.description}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
