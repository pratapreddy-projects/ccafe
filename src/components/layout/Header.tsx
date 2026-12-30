import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { selectCartCount } from '@/features/cart/cartSlice'
import { openCart, selectIsMobileMenuOpen, toggleMobileMenu } from '@/features/ui/uiSlice'
import { selectWishlistCount } from '@/features/wishlist/wishlistSlice'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'
import { NAV_ITEMS } from './navigation'
import { UserMenu } from './UserMenu'

/** Routes that start on a light background and therefore need a solid header immediately. */
const LIGHT_TOP_ROUTES = [/^\/product\//, /^\/login$/, /^\/register$/]

function CountBadge({ count }: { count: number }) {
  if (count === 0) return null
  return (
    <span className="absolute -top-0.5 -right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-espresso-950">
      {count > 99 ? '99+' : count}
    </span>
  )
}

export function Header() {
  const dispatch = useAppDispatch()
  const { pathname, hash } = useLocation()
  const cartCount = useAppSelector(selectCartCount)
  const wishlistCount = useAppSelector(selectWishlistCount)
  const isMobileMenuOpen = useAppSelector(selectIsMobileMenuOpen)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const hasHero = !LIGHT_TOP_ROUTES.some((pattern) => pattern.test(pathname))
  const solid = scrolled || !hasHero
  const tone = solid ? 'dark' : 'light'
  const iconButton = cn(
    'relative grid h-10 w-10 place-items-center rounded-full transition',
    tone === 'light' ? 'text-cream-50 hover:bg-cream-50/10' : 'text-espresso-800 hover:bg-beige-100',
  )

  const isActive = (to: string): boolean => {
    const [path, anchor] = to.split('#')
    if (anchor) return pathname === path && hash === `#${anchor}`
    return to === '/' ? pathname === '/' && !hash : pathname.startsWith(to)
  }

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-500',
        solid ? 'border-b border-beige-200/70 bg-cream-50/90 py-3 shadow-soft backdrop-blur-xl' : 'bg-transparent py-5',
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-full focus:bg-gold-400 focus:px-4 focus:py-2 focus:text-espresso-950">
        Skip to content
      </a>
      <div className="container-luxe flex items-center justify-between gap-6">
        <Logo tone={tone} />

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={cn(
                    'relative rounded-full px-4 py-2 text-sm font-medium transition',
                    tone === 'light' ? 'text-cream-100/90 hover:text-cream-50' : 'text-espresso-600 hover:text-espresso-900',
                    isActive(item.to) && (tone === 'light' ? 'text-gold-300!' : 'text-espresso-900! font-semibold'),
                  )}
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link to="/menu?focus=search" className={iconButton} aria-label="Search the menu">
            <Search className="h-5 w-5" />
          </Link>
          <Link to="/wishlist" className={cn(iconButton, 'hidden sm:grid')} aria-label={`Wishlist, ${wishlistCount} items`}>
            <Heart className="h-5 w-5" />
            <CountBadge count={wishlistCount} />
          </Link>
          <button type="button" onClick={() => dispatch(openCart())} className={iconButton} aria-label={`Open cart, ${cartCount} items`}>
            <ShoppingBag className="h-5 w-5" />
            <CountBadge count={cartCount} />
          </button>
          <UserMenu tone={tone} />
          <button
            type="button"
            onClick={() => dispatch(toggleMobileMenu())}
            className={cn(iconButton, 'lg:hidden')}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
    </header>
  )
}
