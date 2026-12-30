import { ProductCardSkeleton } from '@/components/common/Skeleton'
import type { CoffeeProduct } from '@/types/product.types'
import { cn } from '@/utils/cn'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: CoffeeProduct[]
  isLoading?: boolean
  skeletonCount?: number
  className?: string
}

export function ProductGrid({ products, isLoading = false, skeletonCount = 8, className }: ProductGridProps) {
  return (
    <div className={cn('grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4', className)} aria-busy={isLoading}>
      {isLoading
        ? Array.from({ length: skeletonCount }, (_, index) => <ProductCardSkeleton key={index} />)
        : products.map((product) => <ProductCard key={product.id} product={product} />)}
    </div>
  )
}
