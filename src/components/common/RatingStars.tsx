import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'

interface RatingStarsProps {
  rating: number
  reviewCount?: number
  size?: 'sm' | 'md'
  className?: string
}

export function RatingStars({ rating, reviewCount, size = 'sm', className }: RatingStarsProps) {
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <span className="sr-only">Rated {rating.toFixed(1)} out of 5</span>
      <div className="flex" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((value) => (
          <Star
            key={value}
            aria-hidden="true"
            className={cn(iconSize, value <= Math.round(rating) ? 'fill-gold-400 text-gold-400' : 'fill-beige-200 text-beige-200')}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-espresso-500" aria-hidden={reviewCount === undefined || undefined}>
        {rating.toFixed(1)}
        {reviewCount !== undefined && <span className="text-espresso-400"> ({reviewCount.toLocaleString('en-IN')})</span>}
      </span>
    </div>
  )
}
