import { Pencil, Trash2 } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { SmartImage } from '@/components/common/SmartImage'
import { decrementQuantity, incrementQuantity, removeFromCart } from '@/features/cart/cartSlice'
import { selectProductById } from '@/features/products/productsSlice'
import { openCustomizer } from '@/features/ui/uiSlice'
import type { CartItem } from '@/types/cart.types'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'
import { describeCustomization } from '@/utils/pricing'

interface CartItemRowProps {
  item: CartItem
  compact?: boolean
  onNavigate?: () => void
}

function CartItemRowComponent({ item, compact = false, onNavigate }: CartItemRowProps) {
  const dispatch = useAppDispatch()
  const product = useAppSelector((state) => selectProductById(state, item.productId))
  const sizeLabel = product?.sizeLabels?.[item.size]
  const details = describeCustomization(item, sizeLabel)

  return (
    <li className={cn('flex gap-4', compact ? 'py-4' : 'py-6')}>
      <Link to={`/product/${item.productId}`} onClick={onNavigate} className="shrink-0">
        <SmartImage
          src={item.image}
          alt={item.name}
          wrapperClassName={cn('rounded-2xl', compact ? 'h-20 w-20' : 'h-24 w-24 sm:h-28 sm:w-28')}
          sizes="120px"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn('font-semibold', compact ? 'text-base' : 'text-lg')}>
              <Link to={`/product/${item.productId}`} onClick={onNavigate} className="hover:text-caramel-600">
                {item.name}
              </Link>
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-espresso-500">{details.join(' · ')}</p>
          </div>
          <p className="shrink-0 font-display text-lg font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</p>
        </div>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
          <QuantityStepper
            size="sm"
            value={item.quantity}
            min={0}
            label={`Quantity of ${item.name}`}
            onIncrement={() => dispatch(incrementQuantity(item.id))}
            onDecrement={() => dispatch(decrementQuantity(item.id))}
          />
          <div className="flex items-center gap-1">
            {product && (
              <button
                type="button"
                onClick={() => dispatch(openCustomizer({ productId: item.productId, cartItemId: item.id }))}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-espresso-600 transition hover:bg-beige-100"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
            )}
            <button
              type="button"
              onClick={() => dispatch(removeFromCart(item.id))}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-50"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  )
}

export const CartItemRow = memo(CartItemRowComponent)
