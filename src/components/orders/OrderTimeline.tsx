import { Bike, Check, ChefHat, CircleX, ClipboardCheck, CreditCard, PartyPopper, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react'
import { getOrderStatusLabel, getProgressIndex, ORDER_PROGRESS } from '@/constants/orders'
import type { CoffeeOrder, OrderStatus } from '@/types/order.types'
import { cn } from '@/utils/cn'
import { formatDateTime } from '@/utils/format'

const readyIcon = (order: CoffeeOrder): LucideIcon =>
  order.orderType === 'delivery' ? Bike : order.orderType === 'dine-in' ? UtensilsCrossed : ShoppingBag

const STEP_ICONS: Record<Exclude<OrderStatus, 'cancelled' | 'ready'>, LucideIcon> = {
  placed: ClipboardCheck,
  'payment-confirmed': CreditCard,
  preparing: ChefHat,
  completed: PartyPopper,
}

export function OrderTimeline({ order }: { order: CoffeeOrder }) {
  const cancelled = order.status === 'cancelled'
  const cancelEvent = order.timeline.find((event) => event.status === 'cancelled')
  const reachedIndex = cancelled
    ? Math.max(0, ...order.timeline.map((event) => getProgressIndex(event.status)))
    : getProgressIndex(order.status)

  return (
    <ol className="relative space-y-0" aria-label="Order progress">
      {ORDER_PROGRESS.map((step, index) => {
        const event = order.timeline.find((entry) => entry.status === step)
        const done = index <= reachedIndex
        const current = !cancelled && index === reachedIndex && order.status !== 'completed'
        const Icon = step === 'ready' ? readyIcon(order) : STEP_ICONS[step]
        const isLast = index === ORDER_PROGRESS.length - 1 && !cancelled
        return (
          <li key={step} className="relative flex gap-4 pb-8 last:pb-0" aria-current={current ? 'step' : undefined}>
            {!isLast && (
              <span
                aria-hidden="true"
                className={cn('absolute top-12 left-6 h-[calc(100%-3rem)] w-0.5 -translate-x-1/2', index < reachedIndex ? 'bg-gold-500' : 'bg-beige-200')}
              />
            )}
            <span
              className={cn(
                'relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 transition',
                done ? 'border-gold-500 bg-espresso-900 text-gold-300' : 'border-beige-200 bg-cream-50 text-espresso-300',
                current && 'ring-4 ring-gold-300/50',
              )}
            >
              {done && !current ? <Check className="h-5 w-5" aria-hidden="true" /> : <Icon className="h-5 w-5" aria-hidden="true" />}
              {current && <span className="absolute inset-0 animate-ping rounded-full border-2 border-gold-400 opacity-40" aria-hidden="true" />}
            </span>
            <div className="pt-2.5">
              <p className={cn('font-semibold', done ? 'text-espresso-900' : 'text-espresso-400')}>
                {getOrderStatusLabel(step, order.orderType)}
                <span className="sr-only">{done ? ' — done' : ' — pending'}</span>
              </p>
              {event && <p className="text-xs text-espresso-500">{formatDateTime(event.at)}</p>}
              {event?.note && <p className="mt-0.5 text-xs text-espresso-400 italic">{event.note}</p>}
            </div>
          </li>
        )
      })}
      {cancelled && (
        <li className="relative flex gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 border-red-300 bg-red-50 text-red-600">
            <CircleX className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="pt-2.5">
            <p className="font-semibold text-red-700">Cancelled</p>
            {cancelEvent && <p className="text-xs text-espresso-500">{formatDateTime(cancelEvent.at)}</p>}
            {cancelEvent?.note && <p className="mt-0.5 text-xs text-espresso-400 italic">{cancelEvent.note}</p>}
          </div>
        </li>
      )}
    </ol>
  )
}
