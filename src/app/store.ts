import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { FLUSH, PAUSE, PERSIST, persistReducer, persistStore, PURGE, REGISTER, REHYDRATE } from 'redux-persist'
import adminReducer from '@/features/admin/adminSlice'
import authReducer, { sessionExpired } from '@/features/auth/authSlice'
import cartReducer from '@/features/cart/cartSlice'
import checkoutReducer from '@/features/checkout/checkoutSlice'
import orderReducer from '@/features/orders/orderSlice'
import paymentReducer from '@/features/payment/paymentSlice'
import productsReducer from '@/features/products/productsSlice'
import uiReducer from '@/features/ui/uiSlice'
import wishlistReducer from '@/features/wishlist/wishlistSlice'
import { configureApiAuth } from '@/services/api'
import { authPersistConfig, cartPersistConfig, rootPersistConfig } from './persistConfig'

const rootReducer = combineReducers({
  auth: persistReducer(authPersistConfig, authReducer),
  products: productsReducer,
  cart: persistReducer(cartPersistConfig, cartReducer),
  wishlist: wishlistReducer,
  orders: orderReducer,
  checkout: checkoutReducer,
  payment: paymentReducer,
  ui: uiReducer,
  admin: adminReducer,
})

const persistedReducer = persistReducer(rootPersistConfig, rootReducer)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
  devTools: import.meta.env.DEV,
})

export const persistor = persistStore(store)

configureApiAuth({
  getToken: () => store.getState().auth.token,
  onUnauthorized: () => {
    if (store.getState().auth.token) store.dispatch(sessionExpired())
  },
})

export type RootState = ReturnType<typeof rootReducer>
export type AppDispatch = typeof store.dispatch
export type AppStore = typeof store
