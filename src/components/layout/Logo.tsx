import { Link } from 'react-router-dom'
import { BRAND } from '@/constants/brand'
import { cn } from '@/utils/cn'

export function Logo({ tone = 'light', className }: { tone?: 'light' | 'dark'; className?: string }) {
  return (
    <Link to="/" className={cn('group flex items-center gap-3', className)} aria-label={`${BRAND.fullName} home`}>
      <span className="relative grid h-10 w-10 place-items-center rounded-full bg-linear-to-br from-gold-300 to-caramel-500 shadow-gold transition-transform duration-500 group-hover:rotate-12">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-espresso-950" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(25 12 12)" fill="currentColor" />
          <path d="M10 5c3.5 3 .5 7 3 10s.5 5-.5 5" stroke="#e1b955" strokeWidth="1.4" fill="none" strokeLinecap="round" transform="rotate(25 12 12)" />
        </svg>
      </span>
      <span className="leading-none whitespace-nowrap">
        <span className={cn('block font-display text-lg font-semibold sm:text-xl', tone === 'light' ? 'text-cream-50' : 'text-espresso-900')}>
          {BRAND.name}
        </span>
        <span className={cn('block text-[10px] tracking-[0.35em] uppercase', tone === 'light' ? 'text-gold-300' : 'text-caramel-500')}>
          Coffee Co.
        </span>
      </span>
    </Link>
  )
}
