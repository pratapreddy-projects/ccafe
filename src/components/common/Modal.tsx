import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title: string
  description?: string
  children: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  hideTitle?: boolean
  dismissible?: boolean
}

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' } as const

export function Modal({ isOpen, onClose, title, description, children, size = 'md', hideTitle = false, dismissible = true }: ModalProps) {
  const titleId = useId()
  const descriptionId = useId()
  const handleClose = () => {
    if (dismissible) onClose()
  }
  const ref = useFocusTrap<HTMLDialogElement>(isOpen, handleClose)
  useLockBodyScroll(isOpen)

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-espresso-950/70 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            aria-hidden="true"
          />
          <motion.dialog
            ref={ref}
            open
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={description ? descriptionId : undefined}
            className={cn(
              'relative m-0 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border-0 bg-cream-50 p-0 text-espresso-900 shadow-luxe sm:rounded-3xl',
              SIZES[size],
            )}
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.98 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
          >
            <header className={cn('flex items-start justify-between gap-4 px-6 pt-6', hideTitle && 'sr-only')}>
              <div>
                <h2 id={titleId} className="text-2xl font-semibold">
                  {title}
                </h2>
                {description && (
                  <p id={descriptionId} className="mt-1 text-sm text-espresso-500">
                    {description}
                  </p>
                )}
              </div>
            </header>
            {dismissible && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="absolute top-4 right-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 text-espresso-700 shadow-soft transition hover:bg-beige-100"
              >
                <X className="h-5 w-5" />
              </button>
            )}
            <div className="overflow-y-auto px-6 pt-4 pb-6">{children}</div>
          </motion.dialog>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
