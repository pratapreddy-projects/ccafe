import { AnimatePresence, motion } from 'framer-motion'
import { Heart, LayoutDashboard, LogIn, LogOut, Package, User } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { closeMobileMenu, selectIsMobileMenuOpen } from '@/features/ui/uiSlice'
import { useLogout } from '@/hooks/useLogout'
import { NAV_ITEMS } from './navigation'

export function MobileMenu() {
  const dispatch = useAppDispatch()
  const isOpen = useAppSelector(selectIsMobileMenuOpen)
  const user = useAppSelector(selectCurrentUser)
  const signOut = useLogout()
  const close = () => dispatch(closeMobileMenu())

  const accountLinks = user
    ? [
        { to: '/profile', label: 'My profile', icon: User },
        { to: '/orders', label: 'My orders', icon: Package },
        { to: '/wishlist', label: 'Wishlist', icon: Heart },
        ...(user.role === 'admin' ? [{ to: '/admin', label: 'Admin dashboard', icon: LayoutDashboard }] : []),
      ]
    : [
        { to: '/login', label: 'Sign in', icon: LogIn },
        { to: '/wishlist', label: 'Wishlist', icon: Heart },
      ]

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.nav
          id="mobile-menu"
          aria-label="Mobile"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          className="fixed inset-x-0 top-[68px] z-30 overflow-hidden border-b border-beige-200 bg-cream-50/98 shadow-luxe backdrop-blur-xl lg:hidden"
        >
          <div className="container-luxe py-6">
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={close} className="block rounded-2xl px-4 py-3 font-display text-xl text-espresso-900 transition hover:bg-beige-100">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-4 grid grid-cols-2 gap-2 border-t border-beige-200 pt-4">
              {accountLinks.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <Link to={to} onClick={close} className="flex items-center gap-2 rounded-2xl bg-beige-100 px-4 py-3 text-sm font-medium text-espresso-800">
                    <Icon className="h-4 w-4 text-caramel-500" aria-hidden="true" /> {label}
                  </Link>
                </li>
              ))}
              {user && (
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      close()
                      void signOut()
                    }}
                    className="flex w-full items-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
                  </button>
                </li>
              )}
            </ul>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
