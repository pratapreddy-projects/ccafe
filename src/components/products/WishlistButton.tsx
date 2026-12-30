import { Heart } from 'lucide-react'
import { useAppSelector } from '@/app/hooks'
import { selectIsInWishlist } from '@/features/wishlist/wishlistSlice'
import { useProductActions } from '@/hooks/useProductActions'
import type { CoffeeProduct } from '@/types/product.types'
import { cn } from '@/utils/cn'

export function WishlistButton({ product, className }: { product: CoffeeProduct; className?: string }) {
  const isSaved = useAppSelector((state) => selectIsInWishlist(state, product.id))
  const { toggleWishlistItem } = useProductActions()
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        toggleWishlistItem(product)
      }}
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
      className={cn(
        'grid h-10 w-10 place-items-center rounded-full bg-cream-50/90 shadow-soft backdrop-blur transition hover:scale-110',
        className,
      )}
    >
      <Heart className={cn('h-5 w-5 transition', isSaved ? 'fill-red-500 text-red-500' : 'text-espresso-700')} />
    </button>
  )
}
