import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'
import { PAYMENT_METHOD_INFO } from '@/constants/payment'
import type { OrderType, PaymentMethod } from '@/types/order.types'

/** Only non-sensitive preferences are kept here; form details live in React Hook Form. */
export interface CheckoutState {
  orderType: OrderType
  paymentMethod: PaymentMethod
}

const initialState: CheckoutState = {
  orderType: 'delivery',
  paymentMethod: 'upi',
}

const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setOrderType: (state, action: PayloadAction<OrderType>) => {
      state.orderType = action.payload
      if (!PAYMENT_METHOD_INFO[state.paymentMethod].availableFor.includes(action.payload)) {
        state.paymentMethod = 'upi'
      }
    },
    setPaymentMethod: (state, action: PayloadAction<PaymentMethod>) => {
      if (PAYMENT_METHOD_INFO[action.payload].availableFor.includes(state.orderType)) {
        state.paymentMethod = action.payload
      }
    },
    resetCheckout: () => initialState,
  },
})

export const { setOrderType, setPaymentMethod, resetCheckout } = checkoutSlice.actions
export default checkoutSlice.reducer

export const selectOrderType = (state: RootState) => state.checkout.orderType
export const selectPaymentMethod = (state: RootState) => state.checkout.paymentMethod
