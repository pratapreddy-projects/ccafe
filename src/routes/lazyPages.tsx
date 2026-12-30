import { lazy } from 'react'

/** Route-level code splitting: each page ships in its own chunk. */
export const HomePage = lazy(() => import('@/pages/Home/HomePage'))
export const ProductsPage = lazy(() => import('@/pages/Products/ProductsPage'))
export const ProductDetailsPage = lazy(() => import('@/pages/ProductDetails/ProductDetailsPage'))
export const CartPage = lazy(() => import('@/pages/Cart/CartPage'))
export const CheckoutPage = lazy(() => import('@/pages/Checkout/CheckoutPage'))
export const OrdersPage = lazy(() => import('@/pages/Orders/OrdersPage'))
export const OrderDetailsPage = lazy(() => import('@/pages/Orders/OrderDetailsPage'))
export const ProfilePage = lazy(() => import('@/pages/Profile/ProfilePage'))
export const WishlistPage = lazy(() => import('@/pages/Wishlist/WishlistPage'))
export const LoginPage = lazy(() => import('@/pages/Login/LoginPage'))
export const RegisterPage = lazy(() => import('@/pages/Login/RegisterPage'))
export const NotFoundPage = lazy(() => import('@/pages/NotFound/NotFoundPage'))

export const AdminLayout = lazy(() => import('@/components/admin/AdminLayout').then((module) => ({ default: module.AdminLayout })))
export const AdminDashboardPage = lazy(() => import('@/pages/Admin/AdminDashboardPage'))
export const AdminOrdersPage = lazy(() => import('@/pages/Admin/AdminOrdersPage'))
export const AdminProductsPage = lazy(() => import('@/pages/Admin/AdminProductsPage'))
export const AdminCategoriesPage = lazy(() => import('@/pages/Admin/AdminCategoriesPage'))
export const AdminCouponsPage = lazy(() => import('@/pages/Admin/AdminCouponsPage'))
export const AdminCustomersPage = lazy(() => import('@/pages/Admin/AdminCustomersPage'))
