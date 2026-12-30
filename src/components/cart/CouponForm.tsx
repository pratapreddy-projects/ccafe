import { CircleCheck, Tag, X } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import {
  applyCoupon,
  removeCoupon,
  selectAppliedCoupon,
  selectCartTotals,
  selectCouponError,
  selectCouponStatus,
} from '@/features/cart/cartSlice'
import { formatCurrency } from '@/utils/format'
import { inputClasses } from '@/utils/styles'

export function CouponForm() {
  const dispatch = useAppDispatch()
  const coupon = useAppSelector(selectAppliedCoupon)
  const status = useAppSelector(selectCouponStatus)
  const error = useAppSelector(selectCouponError)
  const { couponDiscount, couponIneligible } = useAppSelector(selectCartTotals)
  const [code, setCode] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!code.trim()) return
    const result = await dispatch(applyCoupon(code))
    if (applyCoupon.fulfilled.match(result)) setCode('')
  }

  if (coupon) {
    return (
      <div className="rounded-2xl border border-dashed border-gold-500 bg-gold-200/30 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex gap-3">
            <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <div>
              <p className="font-semibold tracking-wider">{coupon.code}</p>
              <p className="text-xs text-espresso-500">{coupon.description}</p>
              {couponIneligible ? (
                <p className="mt-1 text-xs font-medium text-red-600">
                  Add {formatCurrency(coupon.minOrderValue)} worth of items to use this coupon.
                </p>
              ) : (
                <p className="mt-1 text-xs font-semibold text-emerald-700">You save {formatCurrency(couponDiscount)}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => dispatch(removeCoupon())}
            aria-label={`Remove coupon ${coupon.code}`}
            className="rounded-full p-1.5 text-espresso-500 transition hover:bg-beige-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <label htmlFor="coupon-code" className="mb-2 flex items-center gap-2 text-sm font-medium text-espresso-700">
        <Tag className="h-4 w-4" aria-hidden="true" /> Have a coupon?
      </label>
      <div className="flex gap-2">
        <input
          id="coupon-code"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          placeholder="e.g. WELCOME10"
          autoComplete="off"
          aria-invalid={status === 'failed' || undefined}
          aria-describedby={error ? 'coupon-error' : undefined}
          className={inputClasses(status === 'failed', 'py-2.5 tracking-wider uppercase')}
        />
        <Button type="submit" variant="dark" isLoading={status === 'loading'} disabled={!code.trim()}>
          Apply
        </Button>
      </div>
      {status === 'failed' && error && (
        <p id="coupon-error" role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </form>
  )
}
