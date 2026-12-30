import { createSelector, createSlice } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { orderService } from '@/services/orderService'
import type { AsyncStatus } from '@/types/common.types'
import type { CoffeeOrder, CreateOrderPayload } from '@/types/order.types'
import { getErrorMessage } from '@/utils/errors'
import { logout, sessionExpired } from '../auth/authSlice'

export interface OrderState {
  orders: CoffeeOrder[]
  listStatus: AsyncStatus
  listError: string | null
  current: CoffeeOrder | null
  currentStatus: AsyncStatus
  currentError: string | null
  placeStatus: AsyncStatus
  placeError: string | null
  cancelStatus: AsyncStatus
}

const initialState: OrderState = {
  orders: [],
  listStatus: 'idle',
  listError: null,
  current: null,
  currentStatus: 'idle',
  currentError: null,
  placeStatus: 'idle',
  placeError: null,
  cancelStatus: 'idle',
}

export const placeOrder = createAppAsyncThunk<CoffeeOrder, CreateOrderPayload>(
  'orders/place',
  async (payload, { rejectWithValue }) => {
    try {
      return await orderService.createOrder(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchMyOrders = createAppAsyncThunk<CoffeeOrder[], void>(
  'orders/fetchMine',
  async (_, { rejectWithValue }) => {
    try {
      return await orderService.getMyOrders()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchOrderById = createAppAsyncThunk<CoffeeOrder, { orderId: string; silent?: boolean }>(
  'orders/fetchById',
  async ({ orderId }, { rejectWithValue }) => {
    try {
      return await orderService.getOrderById(orderId)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const cancelOrder = createAppAsyncThunk<CoffeeOrder, string>(
  'orders/cancel',
  async (orderId, { rejectWithValue }) => {
    try {
      return await orderService.cancelOrder(orderId)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const upsertOrder = (state: OrderState, order: CoffeeOrder): void => {
  const index = state.orders.findIndex((candidate) => candidate.id === order.id)
  if (index === -1) state.orders.unshift(order)
  else state.orders[index] = order
  if (state.current?.id === order.id || state.current === null) state.current = order
}

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    resetPlaceStatus: (state) => {
      state.placeStatus = 'idle'
      state.placeError = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.placeStatus = 'loading'
        state.placeError = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placeStatus = 'succeeded'
        state.current = action.payload
        upsertOrder(state, action.payload)
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.placeStatus = 'failed'
        state.placeError = action.payload ?? 'Could not place your order.'
      })
      .addCase(fetchMyOrders.pending, (state) => {
        state.listStatus = 'loading'
        state.listError = null
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.listStatus = 'succeeded'
        state.orders = [...action.payload].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      })
      .addCase(fetchMyOrders.rejected, (state, action) => {
        state.listStatus = 'failed'
        state.listError = action.payload ?? 'Could not load your orders.'
      })
      .addCase(fetchOrderById.pending, (state, action) => {
        if (action.meta.arg.silent) return
        state.currentStatus = 'loading'
        state.currentError = null
        if (state.current?.id !== action.meta.arg.orderId) state.current = null
      })
      .addCase(fetchOrderById.fulfilled, (state, action) => {
        state.currentStatus = 'succeeded'
        state.current = action.payload
        upsertOrder(state, action.payload)
      })
      .addCase(fetchOrderById.rejected, (state, action) => {
        if (action.meta.arg.silent) return
        state.currentStatus = 'failed'
        state.currentError = action.payload ?? 'Could not load this order.'
      })
      .addCase(cancelOrder.pending, (state) => {
        state.cancelStatus = 'loading'
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.cancelStatus = 'succeeded'
        upsertOrder(state, action.payload)
      })
      .addCase(cancelOrder.rejected, (state) => {
        state.cancelStatus = 'failed'
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState)
  },
})

export const { resetPlaceStatus } = orderSlice.actions
export default orderSlice.reducer

export const selectMyOrders = (state: RootState) => state.orders.orders
export const selectOrdersStatus = (state: RootState) => state.orders.listStatus
export const selectOrdersError = (state: RootState) => state.orders.listError
export const selectCurrentOrder = (state: RootState) => state.orders.current
export const selectCurrentOrderStatus = (state: RootState) => state.orders.currentStatus
export const selectCurrentOrderError = (state: RootState) => state.orders.currentError
export const selectPlaceOrderStatus = (state: RootState) => state.orders.placeStatus
export const selectCancelStatus = (state: RootState) => state.orders.cancelStatus

export const selectActiveOrders = createSelector([selectMyOrders], (orders) =>
  orders.filter((order) => order.status !== 'completed' && order.status !== 'cancelled'),
)
