import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch } from '@/app/hooks'
import { persistor } from '@/app/store'
import { logout } from '@/features/auth/authSlice'
import { useToast } from './useToast'

/** Signs out, flushes persisted state immediately (so a reload can't restore the session) and returns home. */
export const useLogout = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const toast = useToast()
  return useCallback(async () => {
    await dispatch(logout())
    await persistor.flush()
    toast.info('Signed out', 'See you again soon.')
    navigate('/')
  }, [dispatch, navigate, toast])
}
