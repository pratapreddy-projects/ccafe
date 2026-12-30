import type { ProductReview } from '@/types/product.types'
import { daysAgo } from '@/utils/time'

const REVIEW_POOL: Omit<ProductReview, 'id' | 'date'>[] = [
  { author: 'Aditi P.', rating: 5, comment: 'Perfectly balanced and beautifully presented. Worth every rupee.' },
  { author: 'Vikram S.', rating: 5, comment: 'Consistently excellent — the baristas clearly know their craft.' },
  { author: 'Lakshmi R.', rating: 4, comment: 'Lovely flavour. I went with oat milk and it was super creamy.' },
  { author: 'Farhan A.', rating: 5, comment: 'Arrived hot and well packed. Tastes exactly like it does in the café.' },
  { author: 'Sneha K.', rating: 4, comment: 'A little sweet for me at 100% sugar — 50% is the sweet spot.' },
  { author: 'Gaurav M.', rating: 5, comment: 'My go-to order every morning. Never disappoints.' },
]

/** Deterministic demo reviews so the same product always shows the same set. */
export const getDemoReviews = (productId: string, count = 3): ProductReview[] => {
  const seed = Array.from(productId).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return Array.from({ length: count }, (_, index) => {
    const review = REVIEW_POOL[(seed + index * 2) % REVIEW_POOL.length] ?? REVIEW_POOL[0]
    return {
      id: `${productId}_r${index}`,
      author: review?.author ?? 'Guest',
      rating: review?.rating ?? 5,
      comment: review?.comment ?? '',
      date: daysAgo(3 + ((seed + index * 7) % 40)).toISOString(),
    }
  })
}
