import { ArrowLeft, Coffee, LayoutDashboard, LogOut, Menu, Package, Tags, Ticket, Users, X } from 'lucide-react'
import { Suspense, useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAppSelector } from '@/app/hooks'
import { PageLoader } from '@/components/common/Spinner'
import { AppBootstrap } from '@/components/layout/AppBootstrap'
import { GlobalOverlays } from '@/components/layout/GlobalOverlays'
import { Logo } from '@/components/layout/Logo'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { useLogout } from '@/hooks/useLogout'
import { cn } from '@/utils/cn'

const ADMIN_NAV = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/orders', label: 'Orders', icon: Package, end: false },
  { to: '/admin/products', label: 'Products', icon: Coffee, end: false },
  { to: '/admin/categories', label: 'Categories', icon: Tags, end: false },
  { to: '/admin/coupons', label: 'Coupons', icon: Ticket, end: false },
  { to: '/admin/customers', label: 'Customers', icon: Users, end: false },
] as const

export function AdminLayout() {
  const handleLogout = useLogout()
  const user = useAppSelector(selectCurrentUser)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [today] = useState(() =>
    new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
  )
  const closeMobile = () => setMobileOpen(false)

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="px-6 py-6">
        <Logo />
        <p className="mt-2 text-[10px] tracking-[0.3em] text-cream-200/50 uppercase">Admin console</p>
      </div>
      <nav aria-label="Admin" className="flex-1 px-3">
        <ul className="space-y-1">
          {ADMIN_NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={closeMobile}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition',
                    isActive ? 'bg-gold-400 text-espresso-950 shadow-gold' : 'text-cream-200/70 hover:bg-espresso-800 hover:text-cream-50',
                  )
                }
              >
                <Icon className="h-5 w-5" aria-hidden="true" /> {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="space-y-1 border-t border-cream-200/10 p-3">
        <Link to="/" onClick={closeMobile} className="flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-cream-200/70 transition hover:bg-espresso-800 hover:text-cream-50">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> Back to store
        </Link>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm text-red-300 transition hover:bg-espresso-800"
        >
          <LogOut className="h-5 w-5" aria-hidden="true" /> Sign out
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-cream-100 lg:grid lg:grid-cols-[260px_1fr]">
      <AppBootstrap />
      <div className="hidden bg-espresso-950 lg:block">
        <aside className="sticky top-0 h-screen">{sidebar}</aside>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-espresso-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 bg-espresso-950">{sidebar}</aside>
        </div>
      )}

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-beige-200 bg-cream-50/90 px-4 py-4 backdrop-blur-xl sm:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-full hover:bg-beige-100 lg:hidden"
            aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <p className="hidden text-sm text-espresso-500 sm:block">{today}</p>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold">{user?.name}</p>
              <p className="text-xs text-espresso-400">Administrator</p>
            </div>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400 font-bold text-espresso-950">
              {user?.name.charAt(0).toUpperCase()}
            </span>
          </div>
        </header>
        <main id="main" className="px-4 py-8 sm:px-8">
          <Suspense fallback={<PageLoader label="Loading dashboard…" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      <GlobalOverlays />
    </div>
  )
}
