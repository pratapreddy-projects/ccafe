import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { refreshCurrentUser, selectAuthToken, sessionExpired } from '@/features/auth/authSlice'
import { fetchCategories, fetchProducts } from '@/features/products/productsSlice'

/** One-time data loading and session validation shared by every layout. */
export function AppBootstrap() {
  const dispatch = useAppDispatch()
  const token = useAppSelector(selectAuthToken)
  const expiresAt = useAppSelector((state) => state.auth.expiresAt)
  const productsStatus = useAppSelector((state) => state.products.status)
  const categoriesStatus = useAppSelector((state) => state.products.categoriesStatus)

  useEffect(() => {
    if (productsStatus === 'idle') void dispatch(fetchProducts())
    if (categoriesStatus === 'idle') void dispatch(fetchCategories())
  }, [dispatch, productsStatus, categoriesStatus])

  useEffect(() => {
    if (!token) return undefined
    if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
      dispatch(sessionExpired())
      return undefined
    }
    void dispatch(refreshCurrentUser())
    if (!expiresAt) return undefined
    const timer = window.setTimeout(() => dispatch(sessionExpired()), new Date(expiresAt).getTime() - Date.now())
    return () => window.clearTimeout(timer)
  }, [dispatch, token, expiresAt])

  return null
}
