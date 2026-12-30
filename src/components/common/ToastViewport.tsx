import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { dismissToast, selectToasts, type Toast } from '@/features/ui/uiSlice'
import { cn } from '@/utils/cn'

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info } as const
const TONES = {
  success: 'text-emerald-400',
  error: 'text-red-400',
  info: 'text-gold-400',
} as const

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch()
  const Icon = ICONS[toast.variant]

  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(dismissToast(toast.id)), toast.variant === 'error' ? 6000 : 3500)
    return () => window.clearTimeout(timer)
  }, [dispatch, toast.id, toast.variant])

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60 }}
      role={toast.variant === 'error' ? 'alert' : 'status'}
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-espresso-700 bg-espresso-900/95 p-4 text-cream-100 shadow-luxe backdrop-blur"
    >
      <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', TONES[toast.variant])} aria-hidden="true" />
      <div className="flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-xs text-cream-200/70">{toast.description}</p>}
      </div>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        aria-label="Dismiss notification"
        className="rounded-full p-1 text-cream-200/60 transition hover:bg-espresso-700 hover:text-cream-50"
      >
        <X className="h-4 w-4" />
      </button>
    </motion.li>
  )
}

export function ToastViewport() {
  const toasts = useAppSelector(selectToasts)
  return (
    <ol
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:bottom-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} />
        ))}
      </AnimatePresence>
    </ol>
  )
}
