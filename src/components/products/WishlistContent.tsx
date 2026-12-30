import { Heart } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { selectProductsStatus } from '@/features/products/productsSlice'
import { clearWishlist, selectWishlistProducts } from '@/features/wishlist/wishlistSlice'
import { buttonClasses } from '@/utils/styles'
import { ProductGrid } from './ProductGrid'

export function WishlistContent() {
  const dispatch = useAppDispatch()
  const products = useAppSelector(selectWishlistProducts)
  const status = useAppSelector(selectProductsStatus)

  if (status === 'succeeded' && products.length === 0) {
    return (
      <EmptyState
        icon={Heart}
        title="Your wishlist is empty"
        description="Tap the heart on any coffee to save it for later."
        action={
          <Link to="/menu" className={buttonClasses('dark', 'lg')}>
            Discover coffees
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-espresso-500">
          {products.length} saved coffee{products.length === 1 ? '' : 's'}
        </p>
        {products.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => dispatch(clearWishlist())}>
            Clear wishlist
          </Button>
        )}
      </div>
      <ProductGrid products={products} isLoading={status !== 'succeeded'} skeletonCount={4} />
    </div>
  )
}
