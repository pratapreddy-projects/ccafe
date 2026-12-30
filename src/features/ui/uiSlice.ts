import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'

export type ToastVariant = 'success' | 'error' | 'info'

export interface Toast {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

export interface CustomizerState {
  productId: string
  /** Present when editing an existing cart line. */
  cartItemId: string | null
}

export interface UiState {
  toasts: Toast[]
  isCartOpen: boolean
  isMobileMenuOpen: boolean
  customizer: CustomizerState | null
}

const initialState: UiState = {
  toasts: [],
  isCartOpen: false,
  isMobileMenuOpen: false,
  customizer: null,
}

const MAX_TOASTS = 4

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: {
      reducer: (state, action: PayloadAction<Toast>) => {
        state.toasts = [...state.toasts, action.payload].slice(-MAX_TOASTS)
      },
      prepare: (toast: Omit<Toast, 'id'>) => ({ payload: { ...toast, id: nanoid() } }),
    },
    dismissToast: (state, action: PayloadAction<string>) => {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload)
    },
    openCart: (state) => {
      state.isCartOpen = true
      state.isMobileMenuOpen = false
    },
    closeCart: (state) => {
      state.isCartOpen = false
    },
    toggleMobileMenu: (state) => {
      state.isMobileMenuOpen = !state.isMobileMenuOpen
    },
    closeMobileMenu: (state) => {
      state.isMobileMenuOpen = false
    },
    openCustomizer: (state, action: PayloadAction<{ productId: string; cartItemId?: string }>) => {
      state.customizer = { productId: action.payload.productId, cartItemId: action.payload.cartItemId ?? null }
      state.isCartOpen = false
    },
    closeCustomizer: (state) => {
      state.customizer = null
    },
  },
})

export const {
  showToast,
  dismissToast,
  openCart,
  closeCart,
  toggleMobileMenu,
  closeMobileMenu,
  openCustomizer,
  closeCustomizer,
} = uiSlice.actions
export default uiSlice.reducer

export const selectToasts = (state: RootState) => state.ui.toasts
export const selectIsCartOpen = (state: RootState) => state.ui.isCartOpen
export const selectIsMobileMenuOpen = (state: RootState) => state.ui.isMobileMenuOpen
export const selectCustomizer = (state: RootState) => state.ui.customizer
