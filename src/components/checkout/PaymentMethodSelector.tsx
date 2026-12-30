import { PaymentMethodIcon } from '@/components/payment/PaymentMethodIcon'
import { getPaymentMethodsFor, PAYMENT_GROUP_LABELS } from '@/constants/payment'
import type { OrderType, PaymentMethod } from '@/types/order.types'
import type { PaymentMethodGroup } from '@/types/payment.types'
import { cn } from '@/utils/cn'

interface PaymentMethodSelectorProps {
  orderType: OrderType
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
  error?: string
}

const GROUP_ORDER: PaymentMethodGroup[] = ['upi', 'card', 'other', 'offline']

export function PaymentMethodSelector({ orderType, value, onChange, error }: PaymentMethodSelectorProps) {
  const methods = getPaymentMethodsFor(orderType)
  return (
    <fieldset aria-describedby={error ? 'payment-method-error' : undefined}>
      <legend className="sr-only">Payment method</legend>
      <div className="space-y-6">
        {GROUP_ORDER.map((group) => {
          const groupMethods = methods.filter((method) => method.group === group)
          if (groupMethods.length === 0) return null
          return (
            <div key={group}>
              <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-espresso-400 uppercase">{PAYMENT_GROUP_LABELS[group]}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {groupMethods.map((method) => {
                  const selected = value === method.id
                  return (
                    <label
                      key={method.id}
                      className={cn(
                        'flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition',
                        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold-400',
                        selected ? 'border-gold-500 bg-gold-200/30 shadow-gold' : 'border-beige-200 bg-cream-50 hover:border-espresso-300',
                      )}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.id}
                        checked={selected}
                        onChange={() => onChange(method.id)}
                        className="sr-only"
                      />
                      <span
                        className={cn(
                          'grid h-11 w-11 shrink-0 place-items-center rounded-xl',
                          selected ? 'bg-espresso-900 text-gold-300' : 'bg-beige-100 text-espresso-600',
                        )}
                      >
                        <PaymentMethodIcon method={method.id} className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-espresso-900">{method.label}</span>
                        <span className="block truncate text-xs text-espresso-500">{method.description}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn('h-5 w-5 shrink-0 rounded-full border-2', selected ? 'border-[6px] border-espresso-900' : 'border-beige-300')}
                      />
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
      {error && (
        <p id="payment-method-error" role="alert" className="mt-3 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </fieldset>
  )
}
