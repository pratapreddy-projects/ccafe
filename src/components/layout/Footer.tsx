import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { BRAND } from '@/constants/brand'
import { selectActiveCategories, setFilters } from '@/features/products/productsSlice'
import { Logo } from './Logo'

const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectActiveCategories).slice(0, 6)

  return (
    <footer className="relative overflow-hidden bg-espresso-950 text-cream-200">
      <div className="pointer-events-none absolute -top-40 -right-40 h-96 w-96 rounded-full bg-gold-500/10 blur-3xl" aria-hidden="true" />
      <div className="container-luxe relative grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-cream-200/70">
            Small-batch roasters and obsessive baristas crafting extraordinary coffee in Bengaluru since 2016. {BRAND.tagline}
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-cream-200/15 px-4 py-2 text-xs text-cream-200/80">
            <Clock className="h-4 w-4 text-gold-400" aria-hidden="true" /> {BRAND.hours}
          </p>
        </div>

        <nav aria-label="Menu categories" className="lg:col-span-2">
          <h2 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Menu</h2>
          <ul className="space-y-3 text-sm">
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  to={`/menu?category=${category.id}`}
                  onClick={() => dispatch(setFilters({ category: category.id }))}
                  className="text-cream-200/70 transition hover:text-gold-300"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Company" className="lg:col-span-2">
          <h2 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Explore</h2>
          <ul className="space-y-3 text-sm">
            {[
              { to: '/#about', label: 'Our story' },
              { to: '/#offers', label: 'Offers' },
              { to: '/menu', label: 'Full menu' },
              { to: '/orders', label: 'Track your order' },
              { to: '/profile', label: 'My account' },
            ].map((link) => (
              <li key={link.to}>
                <Link to={link.to} className="text-cream-200/70 transition hover:text-gold-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <address className="not-italic lg:col-span-4">
          <h2 className="mb-5 font-sans text-xs font-semibold tracking-[0.25em] text-gold-400 uppercase">Visit & contact</h2>
          <ul className="space-y-4 text-sm">
            <li>
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(BRAND.address)}`}
                target="_blank"
                rel="noreferrer noopener"
                className="flex gap-3 text-cream-200/70 transition hover:text-gold-300"
              >
                <MapPin className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" /> {BRAND.address}
              </a>
            </li>
            <li>
              <a href={`tel:${BRAND.phone.replace(/\s/g, '')}`} className="flex gap-3 text-cream-200/70 transition hover:text-gold-300">
                <Phone className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" /> {BRAND.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND.email}`} className="flex gap-3 text-cream-200/70 transition hover:text-gold-300">
                <Mail className="h-5 w-5 shrink-0 text-gold-400" aria-hidden="true" /> {BRAND.email}
              </a>
            </li>
          </ul>
        </address>
      </div>
      <div className="border-t border-cream-200/10">
        <div className="container-luxe flex flex-col items-center justify-between gap-3 py-6 text-xs text-cream-200/50 md:flex-row">
          <p>
            © {CURRENT_YEAR} {BRAND.fullName}. All rights reserved.
          </p>
          <p>Photography courtesy of Unsplash contributors · Prices inclusive of menu discounts, exclusive of GST.</p>
        </div>
      </div>
    </footer>
  )
}
