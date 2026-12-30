import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useFocusTrap } from '@/hooks/useFocusTrap'
import { useLockBodyScroll } from '@/hooks/useLockBodyScroll'
import { cn } from '@/utils/cn'

interface DrawerProps {
  isOpen: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  side?: 'left' | 'right'
  className?: string
}

export function Drawer({ isOpen, onClose, title, children, footer, side = 'right', className }: DrawerProps) {
  const titleId = useId()
  const ref = useFocusTrap<HTMLDialogElement>(isOpen, onClose)
  useLockBodyScroll(isOpen)
  const offset = side === 'right' ? '100%' : '-100%'

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            className="absolute inset-0 bg-espresso-950/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.dialog
            ref={ref}
            open
            aria-modal="true"
            aria-labelledby={titleId}
            className={cn(
              'absolute top-0 m-0 flex h-full max-h-none w-full max-w-md flex-col border-0 bg-cream-50 p-0 text-espresso-900 shadow-luxe',
              side === 'right' ? 'right-0 left-auto' : 'right-auto left-0',
              className,
            )}
            initial={{ x: offset }}
            animate={{ x: 0 }}
            exit={{ x: offset }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
          >
            <header className="flex items-center justify-between border-b border-beige-200 px-6 py-5">
              <h2 id={titleId} className="text-2xl font-semibold">
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="grid h-10 w-10 place-items-center rounded-full text-espresso-700 transition hover:bg-beige-100"
              >
                <X className="h-5 w-5" />
              </button>
            </header>
            <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>
            {footer && <footer className="border-t border-beige-200 px-6 py-5">{footer}</footer>}
          </motion.dialog>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
