import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { ErrorState } from '@/components/common/ErrorState'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ProductGrid } from '@/components/products/ProductGrid'
import { fetchProducts, selectProductsError, selectProductsStatus } from '@/features/products/productsSlice'
import type { CoffeeProduct } from '@/types/product.types'
import { buttonClasses } from '@/utils/styles'

interface ProductShowcaseProps {
  id: string
  eyebrow: string
  title: ReactNode
  description: string
  products: CoffeeProduct[]
  className?: string
}

export function ProductShowcase({ id, eyebrow, title, description, products, className }: ProductShowcaseProps) {
  const dispatch = useAppDispatch()
  const status = useAppSelector(selectProductsStatus)
  const error = useAppSelector(selectProductsError)
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={className}>
      <div className="container-luxe">
        <SectionHeading
          id={`${id}-title`}
          eyebrow={eyebrow}
          title={title}
          description={description}
          action={
            <Link to="/menu" className={buttonClasses('outline', 'md', 'shrink-0')}>
              View full menu <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />
        {status === 'failed' && error ? (
          <ErrorState message={error} onRetry={() => void dispatch(fetchProducts())} />
        ) : (
          <ProductGrid products={products} isLoading={status !== 'succeeded' && products.length === 0} skeletonCount={4} />
        )}
      </div>
    </section>
  )
}
