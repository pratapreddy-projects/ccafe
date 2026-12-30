import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, Heart, LayoutDashboard, LogOut, Package, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useLogout } from '@/hooks/useLogout'
import { cn } from '@/utils/cn'

export function UserMenu({ tone }: { tone: 'light' | 'dark' }) {
  const user = useAppSelector(selectCurrentUser)
  const signOut = useLogout()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isOpen) return undefined
    const handlePointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setIsOpen(false)
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  if (!user) {
    return (
      <Link
        to="/login"
        className={cn(
          'hidden items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition sm:inline-flex',
          tone === 'light' ? 'text-cream-50 hover:bg-cream-50/10' : 'text-espresso-800 hover:bg-beige-100',
        )}
      >
        <User className="h-4 w-4" aria-hidden="true" /> Sign in
      </Link>
    )
  }

  const items = [
    { to: '/profile', label: 'My profile', icon: User },
    { to: '/orders', label: 'My orders', icon: Package },
    { to: '/wishlist', label: 'Wishlist', icon: Heart },
    ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin dashboard', icon: LayoutDashboard }] : []),
  ]

  const handleLogout = async () => {
    setIsOpen(false)
    await signOut()
  }

  return (
    <div ref={containerRef} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(
          'flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition',
          tone === 'light' ? 'text-cream-50 hover:bg-cream-50/10' : 'text-espresso-800 hover:bg-beige-100',
        )}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gold-400 text-sm font-bold text-espresso-950">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <span className="hidden max-w-24 truncate text-sm font-medium lg:block">{user.name.split(' ')[0]}</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 mt-3 w-60 overflow-hidden rounded-2xl border border-beige-200 bg-cream-50 py-2 text-espresso-800 shadow-luxe"
          >
            <div className="border-b border-beige-200 px-4 pt-1 pb-3">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="truncate text-xs text-espresso-400">{user.email || user.mobile}</p>
            </div>
            {items.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                role="menuitem"
                onClick={() => setIsOpen(false)}
                className="flex items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-beige-100"
              >
                <Icon className="h-4 w-4 text-caramel-500" aria-hidden="true" /> {label}
              </Link>
            ))}
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 border-t border-beige-200 px-4 py-2.5 text-sm text-red-700 transition hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
