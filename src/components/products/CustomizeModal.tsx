import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Modal } from '@/components/common/Modal'
import { PriceTag } from '@/components/common/PriceTag'
import { SmartImage } from '@/components/common/SmartImage'
import { addToCart, selectCartItemById, updateCartItem } from '@/features/cart/cartSlice'
import { selectProductById } from '@/features/products/productsSlice'
import { closeCustomizer, selectCustomizer } from '@/features/ui/uiSlice'
import { useToast } from '@/hooks/useToast'
import type { CoffeeCustomization } from '@/types/cart.types'
import { createCartItem, getEffectiveBasePrice } from '@/utils/pricing'
import { CustomizationPanel } from './CustomizationPanel'

/** Global "customise your drink" dialog — used for quick-add and for editing cart lines. */
export function CustomizeModal() {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const customizer = useAppSelector(selectCustomizer)
  const product = useAppSelector((state) => selectProductById(state, customizer?.productId))
  const cartItem = useAppSelector((state) => selectCartItemById(state, customizer?.cartItemId ?? null))
  const isEditing = Boolean(cartItem)
  const close = () => dispatch(closeCustomizer())

  const handleSubmit = (customization: CoffeeCustomization, quantity: number) => {
    if (!product) return
    const item = createCartItem(product, customization, quantity)
    if (cartItem) {
      dispatch(updateCartItem({ previousId: cartItem.id, item }))
      toast.success('Cart updated', product.name)
    } else {
      dispatch(addToCart(item))
      toast.success('Added to cart', `${quantity} × ${product.name}`)
    }
    close()
  }

  return (
    <Modal isOpen={Boolean(customizer && product)} onClose={close} title={isEditing ? 'Edit your drink' : 'Customise your drink'} size="lg">
      {product && (
        <div className="space-y-6">
          <div className="flex gap-4">
            <SmartImage src={product.image} alt={product.name} wrapperClassName="h-24 w-24 shrink-0 rounded-2xl sm:h-28 sm:w-28" sizes="120px" />
            <div className="min-w-0">
              <h3 className="text-2xl font-semibold">{product.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm text-espresso-500">{product.description}</p>
              <PriceTag price={getEffectiveBasePrice(product)} originalPrice={product.price} size="sm" prefix="From" className="mt-2" />
            </div>
          </div>
          <CustomizationPanel
            key={`${product.id}-${cartItem?.id ?? 'new'}`}
            product={product}
            initialCustomization={cartItem}
            initialQuantity={cartItem?.quantity ?? 1}
            submitLabel={isEditing ? 'Update item' : 'Add to cart'}
            stickyFooter
            onSubmit={handleSubmit}
          />
        </div>
      )}
    </Modal>
  )
}
