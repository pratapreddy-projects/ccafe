import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export type BadgeTone = 'gold' | 'dark' | 'cream' | 'green' | 'red' | 'blue' | 'amber' | 'neutral'

const TONES: Record<BadgeTone, string> = {
  gold: 'bg-gold-400 text-espresso-950',
  dark: 'bg-espresso-900/85 text-cream-100 backdrop-blur',
  cream: 'bg-cream-50/90 text-espresso-800 backdrop-blur',
  green: 'bg-emerald-100 text-emerald-800',
  red: 'bg-red-100 text-red-800',
  blue: 'bg-sky-100 text-sky-800',
  amber: 'bg-amber-100 text-amber-800',
  neutral: 'bg-beige-100 text-espresso-700',
}

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-wide uppercase',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
