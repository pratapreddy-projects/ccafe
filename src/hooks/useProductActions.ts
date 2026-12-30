import { useCallback } from 'react'
import { useAppDispatch, useAppStore } from '@/app/hooks'
import { addToCart } from '@/features/cart/cartSlice'
import { openCustomizer } from '@/features/ui/uiSlice'
import { toggleWishlist } from '@/features/wishlist/wishlistSlice'
import type { CoffeeCustomization } from '@/types/cart.types'
import type { CoffeeProduct } from '@/types/product.types'
import { createCartItem, getDefaultCustomization } from '@/utils/pricing'
import { useToast } from './useToast'

/** Shared add-to-cart / wishlist behaviour with consistent feedback. */
export const useProductActions = () => {
  const dispatch = useAppDispatch()
  const store = useAppStore()
  const toast = useToast()

  const addProductToCart = useCallback(
    (product: CoffeeProduct, customization?: CoffeeCustomization, quantity = 1) => {
      if (!product.isAvailable) {
        toast.error(`${product.name} is currently unavailable`)
        return
      }
      dispatch(addToCart(createCartItem(product, customization ?? getDefaultCustomization(product), quantity)))
      toast.success('Added to cart', `${quantity} × ${product.name}`)
    },
    [dispatch, toast],
  )

  const customize = useCallback((productId: string) => dispatch(openCustomizer({ productId })), [dispatch])

  const toggleWishlistItem = useCallback(
    (product: CoffeeProduct) => {
      const wasSaved = store.getState().wishlist.productIds.includes(product.id)
      dispatch(toggleWishlist(product.id))
      if (wasSaved) toast.info('Removed from wishlist', product.name)
      else toast.success('Saved to wishlist', product.name)
    },
    [dispatch, store, toast],
  )

  return { addProductToCart, customize, toggleWishlistItem }
}
