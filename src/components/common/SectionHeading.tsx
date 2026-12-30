import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  align?: 'left' | 'center'
  tone?: 'dark' | 'light'
  action?: ReactNode
  className?: string
  id?: string
}

export function SectionHeading({ eyebrow, title, description, align = 'left', tone = 'dark', action, className, id }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-10 flex flex-col gap-4 md:mb-14',
        align === 'center' ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between',
        className,
      )}
    >
      <div className={cn('max-w-2xl', align === 'center' && 'mx-auto')}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 id={id} className={cn('text-3xl leading-tight font-semibold md:text-5xl', tone === 'light' ? 'text-cream-50' : 'text-espresso-900')}>
          {title}
        </h2>
        {description && (
          <p className={cn('mt-4 text-base leading-relaxed md:text-lg', tone === 'light' ? 'text-cream-200/80' : 'text-espresso-500')}>
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  )
}
