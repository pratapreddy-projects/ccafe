import { createSelector, createSlice, isPending, isRejected } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { couponService } from '@/services/couponService'
import { customerService } from '@/services/customerService'
import { orderService } from '@/services/orderService'
import type { Coupon, CouponInput } from '@/types/cart.types'
import type { AsyncStatus } from '@/types/common.types'
import type { CoffeeOrder, OrderType, UpdateOrderStatusPayload } from '@/types/order.types'
import type { Customer, CustomerSummary } from '@/types/user.types'
import { getErrorMessage } from '@/utils/errors'
import { logout, sessionExpired } from '../auth/authSlice'

export interface AdminState {
  orders: CoffeeOrder[]
  ordersStatus: AsyncStatus
  customers: CustomerSummary[]
  customersStatus: AsyncStatus
  coupons: Coupon[]
  couponsStatus: AsyncStatus
  mutationStatus: AsyncStatus
  error: string | null
}

const initialState: AdminState = {
  orders: [],
  ordersStatus: 'idle',
  customers: [],
  customersStatus: 'idle',
  coupons: [],
  couponsStatus: 'idle',
  mutationStatus: 'idle',
  error: null,
}

export const fetchAdminOrders = createAppAsyncThunk<CoffeeOrder[], void>(
  'admin/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      return await orderService.getAllOrders()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateOrderStatus = createAppAsyncThunk<CoffeeOrder, UpdateOrderStatusPayload>(
  'admin/updateOrderStatus',
  async (payload, { rejectWithValue }) => {
    try {
      return await orderService.updateOrderStatus(payload)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchCustomers = createAppAsyncThunk<CustomerSummary[], void>(
  'admin/fetchCustomers',
  async (_, { rejectWithValue }) => {
    try {
      return await customerService.getCustomers()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const setCustomerActive = createAppAsyncThunk<Customer, { customerId: string; isActive: boolean }>(
  'admin/setCustomerActive',
  async ({ customerId, isActive }, { rejectWithValue }) => {
    try {
      return await customerService.setCustomerActive(customerId, isActive)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchCoupons = createAppAsyncThunk<Coupon[], void>('admin/fetchCoupons', async (_, { rejectWithValue }) => {
  try {
    return await couponService.getCoupons()
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const createCoupon = createAppAsyncThunk<Coupon, CouponInput>(
  'admin/createCoupon',
  async (input, { rejectWithValue }) => {
    try {
      return await couponService.createCoupon(input)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateCoupon = createAppAsyncThunk<Coupon, { id: string; input: CouponInput }>(
  'admin/updateCoupon',
  async ({ id, input }, { rejectWithValue }) => {
    try {
      return await couponService.updateCoupon(id, input)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const deleteCoupon = createAppAsyncThunk<string, string>('admin/deleteCoupon', async (id, { rejectWithValue }) => {
  try {
    return await couponService.deleteCoupon(id)
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

const mutationThunks = [updateOrderStatus, setCustomerActive, createCoupon, updateCoupon, deleteCoupon] as const

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminOrders.pending, (state) => {
        state.ordersStatus = 'loading'
        state.error = null
      })
      .addCase(fetchAdminOrders.fulfilled, (state, action) => {
        state.ordersStatus = 'succeeded'
        state.orders = [...action.payload].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      })
      .addCase(fetchAdminOrders.rejected, (state, action) => {
        state.ordersStatus = 'failed'
        state.error = action.payload ?? 'Could not load orders.'
      })
      .addCase(fetchCustomers.pending, (state) => {
        state.customersStatus = 'loading'
      })
      .addCase(fetchCustomers.fulfilled, (state, action) => {
        state.customersStatus = 'succeeded'
        state.customers = action.payload
      })
      .addCase(fetchCustomers.rejected, (state, action) => {
        state.customersStatus = 'failed'
        state.error = action.payload ?? 'Could not load customers.'
      })
      .addCase(fetchCoupons.pending, (state) => {
        state.couponsStatus = 'loading'
      })
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.couponsStatus = 'succeeded'
        state.coupons = action.payload
      })
      .addCase(fetchCoupons.rejected, (state, action) => {
        state.couponsStatus = 'failed'
        state.error = action.payload ?? 'Could not load coupons.'
      })
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        const index = state.orders.findIndex((order) => order.id === action.payload.id)
        if (index !== -1) state.orders[index] = action.payload
      })
      .addCase(setCustomerActive.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        const customer = state.customers.find((candidate) => candidate.id === action.payload.id)
        if (customer) customer.isActive = action.payload.isActive
      })
      .addCase(createCoupon.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.coupons.unshift(action.payload)
      })
      .addCase(updateCoupon.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        const index = state.coupons.findIndex((coupon) => coupon.id === action.payload.id)
        if (index !== -1) state.coupons[index] = action.payload
      })
      .addCase(deleteCoupon.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.coupons = state.coupons.filter((coupon) => coupon.id !== action.payload)
      })
      .addCase(logout.fulfilled, () => initialState)
      .addCase(sessionExpired, () => initialState)
      .addMatcher(isPending(...mutationThunks), (state) => {
        state.mutationStatus = 'loading'
      })
      .addMatcher(isRejected(...mutationThunks), (state) => {
        state.mutationStatus = 'failed'
      })
  },
})

export default adminSlice.reducer

export const selectAdminOrders = (state: RootState) => state.admin.orders
export const selectAdminOrdersStatus = (state: RootState) => state.admin.ordersStatus
export const selectAdminCustomers = (state: RootState) => state.admin.customers
export const selectAdminCustomersStatus = (state: RootState) => state.admin.customersStatus
export const selectAdminCoupons = (state: RootState) => state.admin.coupons
export const selectAdminCouponsStatus = (state: RootState) => state.admin.couponsStatus
export const selectAdminMutationStatus = (state: RootState) => state.admin.mutationStatus
export const selectAdminError = (state: RootState) => state.admin.error

const selectRevenueOrders = createSelector([selectAdminOrders], (orders) =>
  orders.filter((order) => order.status !== 'cancelled' && order.paymentStatus !== 'failed'),
)

export const selectDashboardStats = createSelector(
  [selectRevenueOrders, selectAdminOrders, selectAdminCustomers, (state: RootState) => state.products.items],
  (revenueOrders, allOrders, customers, products) => {
    const revenue = revenueOrders.reduce((sum, order) => sum + order.pricing.total, 0)
    const pending = allOrders.filter((order) => !['completed', 'cancelled'].includes(order.status)).length
    return {
      totalRevenue: revenue,
      totalOrders: allOrders.length,
      totalCustomers: customers.length,
      totalProducts: products.length,
      pendingOrders: pending,
      averageOrderValue: revenueOrders.length > 0 ? revenue / revenueOrders.length : 0,
    }
  },
)

export interface RevenuePoint {
  date: string
  label: string
  revenue: number
  orders: number
}

export const selectRevenueSeries = createSelector([selectRevenueOrders], (orders): RevenuePoint[] => {
  const days = 14
  const points: RevenuePoint[] = []
  const byDay = new Map<string, RevenuePoint>()
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    const key = date.toDateString()
    const point: RevenuePoint = {
      date: date.toISOString(),
      label: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      revenue: 0,
      orders: 0,
    }
    points.push(point)
    byDay.set(key, point)
  }
  orders.forEach((order) => {
    const point = byDay.get(new Date(order.createdAt).toDateString())
    if (point) {
      point.revenue = Math.round(point.revenue + order.pricing.total)
      point.orders += 1
    }
  })
  return points
})

export const selectPopularProducts = createSelector([selectRevenueOrders], (orders) => {
  const tally = new Map<string, { productId: string; name: string; image: string; quantity: number; revenue: number }>()
  orders.forEach((order) =>
    order.items.forEach((item) => {
      const entry = tally.get(item.productId) ?? { productId: item.productId, name: item.name, image: item.image, quantity: 0, revenue: 0 }
      entry.quantity += item.quantity
      entry.revenue += item.unitPrice * item.quantity
      tally.set(item.productId, entry)
    }),
  )
  return [...tally.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 6)
})

export const selectOrdersByType = createSelector([selectRevenueOrders], (orders) => {
  const counts: Record<OrderType, number> = { 'dine-in': 0, takeaway: 0, delivery: 0 }
  orders.forEach((order) => {
    counts[order.orderType] += 1
  })
  return counts
})
