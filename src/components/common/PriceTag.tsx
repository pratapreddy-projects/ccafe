import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'

interface PriceTagProps {
  price: number
  originalPrice?: number
  size?: 'sm' | 'md' | 'lg'
  prefix?: string
  className?: string
}

const SIZES = { sm: 'text-base', md: 'text-xl', lg: 'text-3xl' } as const

export function PriceTag({ price, originalPrice, size = 'md', prefix, className }: PriceTagProps) {
  const discounted = originalPrice !== undefined && originalPrice > price
  return (
    <p className={cn('flex items-baseline gap-2', className)}>
      {prefix && <span className="text-xs text-espresso-400">{prefix}</span>}
      <span className={cn('font-display font-semibold text-espresso-900', SIZES[size])}>{formatCurrency(price)}</span>
      {discounted && (
        <span className="text-sm text-espresso-400 line-through">
          <span className="sr-only">Was </span>
          {formatCurrency(originalPrice)}
        </span>
      )}
    </p>
  )
}
