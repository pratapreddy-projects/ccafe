import { ArrowRight, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { CartItemRow } from '@/components/cart/CartItemRow'
import { CartSummary } from '@/components/cart/CartSummary'
import { CouponForm } from '@/components/cart/CouponForm'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { ORDER_TYPE_INFO } from '@/constants/orders'
import { photo } from '@/data/images'
import { clearCart, selectAppliedCoupon, selectCartItems, selectCartTotals } from '@/features/cart/cartSlice'
import { selectOrderType, setOrderType } from '@/features/checkout/checkoutSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ORDER_TYPES } from '@/types/order.types'
import { cn } from '@/utils/cn'
import { buttonClasses } from '@/utils/styles'

export default function CartPage() {
  useDocumentTitle('Your cart')
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectCartItems)
  const totals = useAppSelector(selectCartTotals)
  const coupon = useAppSelector(selectAppliedCoupon)
  const orderType = useAppSelector(selectOrderType)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <>
      <PageHeader eyebrow="Your cart" title="Ready when you are" image={photo('latteCheers', 1600)} />
      <div className="container-luxe py-12 md:py-16">
        {items.length === 0 ? (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Looks like you haven't added anything yet. Our baristas are waiting to craft something special for you."
            action={
              <Link to="/menu" className={buttonClasses('dark', 'lg')}>
                Browse the menu
              </Link>
            }
          />
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_400px]">
            <section aria-labelledby="cart-items-title" className="card-luxe p-6 md:p-8">
              <div className="flex items-center justify-between border-b border-beige-200 pb-4">
                <h2 id="cart-items-title" className="text-2xl font-semibold">
                  {totals.itemCount} item{totals.itemCount === 1 ? '' : 's'}
                </h2>
                <Button variant="ghost" size="sm" onClick={() => setConfirmClear(true)} leftIcon={<Trash2 className="h-4 w-4" />}>
                  Clear cart
                </Button>
              </div>
              <ul className="divide-y divide-beige-200">
                {items.map((item) => (
                  <CartItemRow key={item.id} item={item} />
                ))}
              </ul>
              <Link to="/menu" className="mt-4 inline-flex text-sm font-medium text-caramel-600 hover:underline">
                ← Continue shopping
              </Link>
            </section>

            <aside aria-labelledby="summary-title" className="space-y-6 lg:sticky lg:top-28 lg:self-start">
              <div className="card-luxe space-y-6 p-6">
                <h2 id="summary-title" className="text-2xl font-semibold">
                  Order summary
                </h2>
                <fieldset>
                  <legend className="mb-3 text-sm font-medium text-espresso-700">How will you enjoy it?</legend>
                  <div className="grid grid-cols-3 gap-2">
                    {ORDER_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={orderType === type}
                        onClick={() => dispatch(setOrderType(type))}
                        className={cn(
                          'rounded-xl border px-2 py-2.5 text-xs font-semibold transition',
                          orderType === type ? 'border-espresso-900 bg-espresso-900 text-cream-50' : 'border-beige-300 hover:border-espresso-500',
                        )}
                      >
                        {ORDER_TYPE_INFO[type].label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <CouponForm />
                <CartSummary totals={totals} orderType={orderType} couponCode={coupon?.code} />
                <Link to="/checkout" className={buttonClasses('primary', 'lg', 'w-full')}>
                  Proceed to checkout <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <p className="flex items-center justify-center gap-2 text-xs text-espresso-400">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Secure checkout · 10 payment options
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
      <ConfirmDialog
        isOpen={confirmClear}
        title="Clear your cart?"
        message="All items and any applied coupon will be removed."
        confirmLabel="Clear cart"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          dispatch(clearCart())
          setConfirmClear(false)
        }}
      />
    </>
  )
}
