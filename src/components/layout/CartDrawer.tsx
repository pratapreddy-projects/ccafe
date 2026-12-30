import { ArrowRight, ShoppingBag } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { CartItemRow } from '@/components/cart/CartItemRow'
import { Drawer } from '@/components/common/Drawer'
import { selectCartItems, selectCartTotals } from '@/features/cart/cartSlice'
import { closeCart, selectIsCartOpen } from '@/features/ui/uiSlice'
import { formatCurrency } from '@/utils/format'
import { buttonClasses } from '@/utils/styles'

export function CartDrawer() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector(selectIsCartOpen)
  const items = useAppSelector(selectCartItems)
  const totals = useAppSelector(selectCartTotals)
  const close = () => dispatch(closeCart())

  return (
    <Drawer
      isOpen={isOpen}
      onClose={close}
      title={`Your cart (${totals.itemCount})`}
      footer={
        items.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-espresso-500">Subtotal</span>
              <span className="font-display text-2xl font-semibold">{formatCurrency(totals.subtotal)}</span>
            </div>
            <p className="text-xs text-espresso-400">Taxes, coupons and delivery are calculated at checkout.</p>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/cart" onClick={close} className={buttonClasses('outline', 'md')}>
                View cart
              </Link>
              <Link to="/checkout" onClick={close} className={buttonClasses('primary', 'md')}>
                Checkout <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-beige-100 text-caramel-500">
            <ShoppingBag className="h-9 w-9" aria-hidden="true" />
          </div>
          <h3 className="text-2xl font-semibold">Your cart is empty</h3>
          <p className="mt-2 text-sm text-espresso-500">Discover something delicious on our menu.</p>
          <Link to="/menu" onClick={close} className={buttonClasses('dark', 'md', 'mt-6')}>
            Explore the menu
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-beige-200">
          {items.map((item) => (
            <CartItemRow key={item.id} item={item} compact onNavigate={close} />
          ))}
        </ul>
      )}
    </Drawer>
  )
}
