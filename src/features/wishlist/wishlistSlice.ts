import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'

export interface WishlistState {
  productIds: string[]
}

const initialState: WishlistState = { productIds: [] }

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    toggleWishlist: (state, action: PayloadAction<string>) => {
      const exists = state.productIds.includes(action.payload)
      state.productIds = exists
        ? state.productIds.filter((id) => id !== action.payload)
        : [action.payload, ...state.productIds]
    },
    removeFromWishlist: (state, action: PayloadAction<string>) => {
      state.productIds = state.productIds.filter((id) => id !== action.payload)
    },
    clearWishlist: () => initialState,
  },
})

export const { toggleWishlist, removeFromWishlist, clearWishlist } = wishlistSlice.actions
export default wishlistSlice.reducer

export const selectWishlistIds = (state: RootState) => state.wishlist.productIds
export const selectWishlistCount = (state: RootState) => state.wishlist.productIds.length
export const selectIsInWishlist = (state: RootState, productId: string) => state.wishlist.productIds.includes(productId)

export const selectWishlistProducts = createSelector(
  [selectWishlistIds, (state: RootState) => state.products.items],
  (ids, products) => {
    const byId = new Map(products.map((product) => [product.id, product]))
    return ids.flatMap((id) => {
      const product = byId.get(id)
      return product ? [product] : []
    })
  },
)
