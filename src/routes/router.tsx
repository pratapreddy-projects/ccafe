import { createBrowserRouter } from 'react-router-dom'
import { MainLayout } from '@/components/layout/MainLayout'
import {
  AdminCategoriesPage,
  AdminCouponsPage,
  AdminCustomersPage,
  AdminDashboardPage,
  AdminLayout,
  AdminOrdersPage,
  AdminProductsPage,
  CartPage,
  CheckoutPage,
  HomePage,
  LoginPage,
  NotFoundPage,
  OrderDetailsPage,
  OrdersPage,
  ProductDetailsPage,
  ProductsPage,
  ProfilePage,
  RegisterPage,
  WishlistPage,
} from './lazyPages'
import { AdminRoute, GuestRoute, ProtectedRoute } from './ProtectedRoute'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'menu', element: <ProductsPage /> },
      { path: 'product/:productId', element: <ProductDetailsPage /> },
      { path: 'cart', element: <CartPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      {
        element: <GuestRoute />,
        children: [
          { path: 'login', element: <LoginPage /> },
          { path: 'register', element: <RegisterPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'checkout', element: <CheckoutPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'orders/:orderId', element: <OrderDetailsPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin',
    element: <AdminRoute />,
    errorElement: <RouteError />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'orders', element: <AdminOrdersPage /> },
          { path: 'products', element: <AdminProductsPage /> },
          { path: 'categories', element: <AdminCategoriesPage /> },
          { path: 'coupons', element: <AdminCouponsPage /> },
          { path: 'customers', element: <AdminCustomersPage /> },
        ],
      },
    ],
  },
])
