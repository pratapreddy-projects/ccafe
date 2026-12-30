import { createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { MAX_ITEM_QUANTITY } from '@/constants/pricing'
import { cartService } from '@/services/cartService'
import { couponService } from '@/services/couponService'
import type { AppliedCoupon, CartItem, Coupon } from '@/types/cart.types'
import type { AsyncStatus } from '@/types/common.types'
import { getErrorMessage } from '@/utils/errors'
import { calculateCartTotals, createCartItem } from '@/utils/pricing'
import { fetchProducts } from '../products/productsSlice'

export interface CartState {
  items: CartItem[]
  coupon: AppliedCoupon | null
  couponStatus: AsyncStatus
  couponError: string | null
  offers: Coupon[]
  offersStatus: AsyncStatus
}

const initialState: CartState = {
  items: [],
  coupon: null,
  couponStatus: 'idle',
  couponError: null,
  offers: [],
  offersStatus: 'idle',
}

const clampQuantity = (quantity: number): number => Math.max(1, Math.min(MAX_ITEM_QUANTITY, Math.floor(quantity)))

export const applyCoupon = createAppAsyncThunk<AppliedCoupon, string>(
  'cart/applyCoupon',
  async (code, { getState, rejectWithValue }) => {
    try {
      const { subtotal } = selectCartTotals(getState())
      return await couponService.validateCoupon(code, subtotal)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchOffers = createAppAsyncThunk<Coupon[], void>(
  'cart/fetchOffers',
  async (_, { rejectWithValue }) => {
    try {
      return await couponService.getActiveOffers()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  { condition: (_, { getState }) => getState().cart.offersStatus === 'idle' },
)

/** Pushes the local cart to the server cart after sign-in (no-op on the demo API). */
export const syncCart = createAppAsyncThunk<CartItem[], void>('cart/sync', async (_, { getState, rejectWithValue }) => {
  try {
    return await cartService.syncCart(getState().cart.items)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

const mergeInto = (items: CartItem[], incoming: CartItem): void => {
  const existing = items.find((item) => item.id === incoming.id)
  if (existing) existing.quantity = clampQuantity(existing.quantity + incoming.quantity)
  else items.push({ ...incoming, quantity: clampQuantity(incoming.quantity) })
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      mergeInto(state.items, action.payload)
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    setQuantity: (state, action: PayloadAction<{ id: string; quantity: number }>) => {
      const item = state.items.find((candidate) => candidate.id === action.payload.id)
      if (item) item.quantity = clampQuantity(action.payload.quantity)
    },
    incrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((candidate) => candidate.id === action.payload)
      if (item) item.quantity = clampQuantity(item.quantity + 1)
    },
    decrementQuantity: (state, action: PayloadAction<string>) => {
      const item = state.items.find((candidate) => candidate.id === action.payload)
      if (!item) return
      if (item.quantity <= 1) state.items = state.items.filter((candidate) => candidate.id !== action.payload)
      else item.quantity -= 1
    },
    /** Replaces a line after re-customisation, merging if it now matches another line. */
    updateCartItem: (state, action: PayloadAction<{ previousId: string; item: CartItem }>) => {
      const { previousId, item } = action.payload
      state.items = state.items.filter((candidate) => candidate.id !== previousId)
      mergeInto(state.items, item)
    },
    clearCart: (state) => {
      state.items = []
      state.coupon = null
      state.couponError = null
      state.couponStatus = 'idle'
    },
    removeCoupon: (state) => {
      state.coupon = null
      state.couponError = null
      state.couponStatus = 'idle'
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyCoupon.pending, (state) => {
        state.couponStatus = 'loading'
        state.couponError = null
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        state.couponStatus = 'succeeded'
        state.coupon = action.payload
      })
      .addCase(applyCoupon.rejected, (state, action) => {
        state.couponStatus = 'failed'
        state.couponError = action.payload ?? 'Could not apply this coupon.'
      })
      .addCase(fetchOffers.pending, (state) => {
        state.offersStatus = 'loading'
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.offersStatus = 'succeeded'
        state.offers = action.payload
      })
      .addCase(fetchOffers.rejected, (state) => {
        state.offersStatus = 'failed'
      })
      // Keep persisted cart prices in sync with the latest catalogue.
      .addCase(fetchProducts.fulfilled, (state, action) => {
        const byId = new Map(action.payload.map((product) => [product.id, product]))
        state.items = state.items.flatMap((item) => {
          const product = byId.get(item.productId)
          if (!product || !product.sizes.includes(item.size)) return []
          return [createCartItem(product, item, item.quantity)]
        })
      })
  },
})

export const {
  addToCart,
  removeFromCart,
  setQuantity,
  incrementQuantity,
  decrementQuantity,
  updateCartItem,
  clearCart,
  removeCoupon,
} = cartSlice.actions
export default cartSlice.reducer

export const selectCartItems = (state: RootState) => state.cart.items
export const selectAppliedCoupon = (state: RootState) => state.cart.coupon
export const selectCouponStatus = (state: RootState) => state.cart.couponStatus
export const selectCouponError = (state: RootState) => state.cart.couponError
export const selectOffers = (state: RootState) => state.cart.offers
export const selectOffersStatus = (state: RootState) => state.cart.offersStatus
const selectOrderType = (state: RootState) => state.checkout.orderType

export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
)

export const selectCartTotals = createSelector([selectCartItems, selectAppliedCoupon, selectOrderType], calculateCartTotals)

export const selectCartItemById = (state: RootState, id: string | null): CartItem | undefined =>
  id ? state.cart.items.find((item) => item.id === id) : undefined
