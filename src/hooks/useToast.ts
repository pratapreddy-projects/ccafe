import { useCallback, useMemo } from 'react'
import { useAppDispatch } from '@/app/hooks'
import { showToast } from '@/features/ui/uiSlice'

export const useToast = () => {
  const dispatch = useAppDispatch()
  const success = useCallback(
    (title: string, description?: string) => dispatch(showToast({ title, description, variant: 'success' })),
    [dispatch],
  )
  const error = useCallback(
    (title: string, description?: string) => dispatch(showToast({ title, description, variant: 'error' })),
    [dispatch],
  )
  const info = useCallback(
    (title: string, description?: string) => dispatch(showToast({ title, description, variant: 'info' })),
    [dispatch],
  )
  return useMemo(() => ({ success, error, info }), [success, error, info])
}
