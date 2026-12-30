import { createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { PAYMENT_CANCELLED_MESSAGE, paymentService } from '@/services/paymentService'
import type { CoffeeOrder } from '@/types/order.types'
import type { PaymentFlowStatus, PaymentIntent, PaymentMode, PaymentResult, TestPaymentOutcome } from '@/types/payment.types'
import { AppError, getErrorMessage } from '@/utils/errors'
import { fetchOrderById } from '../orders/orderSlice'

/** Transient payment state — intentionally never persisted. */
export interface PaymentState {
  mode: PaymentMode
  flow: PaymentFlowStatus
  order: Pick<CoffeeOrder, 'id' | 'paymentMethod' | 'customerName'> | null
  intent: PaymentIntent | null
  result: PaymentResult | null
  error: string | null
}

const initialState: PaymentState = {
  mode: paymentService.mode,
  flow: 'idle',
  order: null,
  intent: null,
  result: null,
  error: null,
}

export const startPayment = createAppAsyncThunk<PaymentIntent, CoffeeOrder>(
  'payment/start',
  async (order, { rejectWithValue }) => {
    try {
      return await paymentService.createIntent(order)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const requireIntent = (state: RootState): PaymentIntent => {
  const intent = state.payment.intent
  if (!intent) throw new AppError('No payment is in progress.')
  return intent
}

export const confirmTestPayment = createAppAsyncThunk<PaymentResult, TestPaymentOutcome>(
  'payment/confirmTest',
  async (outcome, { getState, dispatch, rejectWithValue }) => {
    try {
      const intent = requireIntent(getState())
      const result = await paymentService.confirmTestPayment(intent, outcome)
      void dispatch(fetchOrderById({ orderId: intent.orderId, silent: true }))
      return result
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const payWithRazorpay = createAppAsyncThunk<PaymentResult, void>(
  'payment/razorpay',
  async (_, { getState, dispatch, rejectWithValue }) => {
    try {
      const state = getState()
      const intent = requireIntent(state)
      const user = state.auth.user
      const result = await paymentService.payWithRazorpay(intent, {
        name: user?.name ?? '',
        email: user?.email ?? '',
        contact: user?.mobile ?? '',
      })
      void dispatch(fetchOrderById({ orderId: intent.orderId, silent: true }))
      return result
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const closePayment = createAppAsyncThunk<void, void>('payment/close', async (_, { getState, dispatch }) => {
  const { intent, flow } = getState().payment
  if (intent && flow !== 'succeeded') {
    await paymentService.abandonPayment(intent).catch(() => undefined)
    void dispatch(fetchOrderById({ orderId: intent.orderId, silent: true }))
  }
})

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    retryPayment: (state) => {
      state.flow = state.intent ? 'awaiting-customer' : 'idle'
      state.error = null
      state.result = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(startPayment.pending, (state, action) => {
        const { id, paymentMethod, customerName } = action.meta.arg
        state.flow = 'creating-intent'
        state.order = { id, paymentMethod, customerName }
        state.intent = null
        state.result = null
        state.error = null
      })
      .addCase(startPayment.fulfilled, (state, action) => {
        state.flow = 'awaiting-customer'
        state.intent = action.payload
      })
      .addCase(startPayment.rejected, (state, action) => {
        state.flow = 'failed'
        state.error = action.payload ?? 'Could not start the payment.'
      })
      .addCase(confirmTestPayment.pending, (state) => {
        state.flow = 'verifying'
        state.error = null
      })
      .addCase(payWithRazorpay.pending, (state) => {
        state.flow = 'verifying'
        state.error = null
      })
      .addCase(confirmTestPayment.fulfilled, (state, action) => {
        state.result = action.payload
        state.flow = action.payload.status === 'failed' ? 'failed' : 'succeeded'
        state.error = action.payload.status === 'failed' ? action.payload.message : null
      })
      .addCase(payWithRazorpay.fulfilled, (state, action) => {
        state.result = action.payload
        state.flow = action.payload.status === 'paid' ? 'succeeded' : 'failed'
        state.error = action.payload.status === 'paid' ? null : action.payload.message
      })
      .addCase(confirmTestPayment.rejected, (state, action) => {
        state.flow = 'failed'
        state.error = action.payload ?? 'Payment failed.'
      })
      .addCase(payWithRazorpay.rejected, (state, action) => {
        state.flow = action.payload === PAYMENT_CANCELLED_MESSAGE ? 'cancelled' : 'failed'
        state.error = action.payload ?? 'Payment failed.'
      })
      .addCase(closePayment.fulfilled, () => initialState)
  },
})

export const { retryPayment } = paymentSlice.actions
export default paymentSlice.reducer

export const selectPayment = (state: RootState) => state.payment
export const selectPaymentFlow = (state: RootState) => state.payment.flow
export const selectIsPaymentOpen = (state: RootState) => state.payment.order !== null
