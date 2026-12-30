import { ArrowLeft, Coffee, Flame, Leaf, MapPin, Snowflake, Zap, type LucideIcon } from 'lucide-react'
import { useEffect, useMemo } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Badge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { PriceTag } from '@/components/common/PriceTag'
import { RatingStars } from '@/components/common/RatingStars'
import { Skeleton } from '@/components/common/Skeleton'
import { SmartImage } from '@/components/common/SmartImage'
import { ProductGrid } from '@/components/products/ProductGrid'
import { CustomizationPanel } from '@/components/products/CustomizationPanel'
import { WishlistButton } from '@/components/products/WishlistButton'
import { getDemoReviews } from '@/data/reviews'
import {
  fetchProductById,
  selectCategories,
  selectProductById,
  selectProductDetailError,
  selectProductDetailStatus,
  selectProductsStatus,
  selectRelatedProducts,
} from '@/features/products/productsSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useProductActions } from '@/hooks/useProductActions'
import { formatDate, titleCase } from '@/utils/format'
import { getDiscountPercent, getEffectiveBasePrice } from '@/utils/pricing'
import { buttonClasses } from '@/utils/styles'

export default function ProductDetailsPage() {
  const { productId } = useParams<{ productId: string }>()
  const dispatch = useAppDispatch()
  const product = useAppSelector((state) => selectProductById(state, productId))
  const related = useAppSelector((state) => selectRelatedProducts(state, product))
  const categories = useAppSelector(selectCategories)
  const listStatus = useAppSelector(selectProductsStatus)
  const detailStatus = useAppSelector(selectProductDetailStatus)
  const detailError = useAppSelector(selectProductDetailError)
  const { addProductToCart } = useProductActions()
  const reviews = useMemo(() => (product ? getDemoReviews(product.id) : []), [product])
  useDocumentTitle(product?.name ?? 'Coffee')

  useEffect(() => {
    if (productId && !product && listStatus !== 'loading') void dispatch(fetchProductById(productId))
  }, [dispatch, productId, product, listStatus])

  if (!product) {
    if (detailStatus === 'failed' || (listStatus === 'succeeded' && detailStatus === 'succeeded')) {
      return (
        <div className="container-luxe pt-32 pb-20">
          <EmptyState
            icon={Coffee}
            title="We couldn't find that coffee"
            description={detailError ?? 'It may have been removed from the menu.'}
            action={
              <Link to="/menu" className={buttonClasses('dark')}>
                Back to the menu
              </Link>
            }
          />
        </div>
      )
    }
    return (
      <div className="container-luxe grid gap-12 pt-32 pb-20 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="aspect-square w-full rounded-[2.5rem]" />
        <div className="space-y-4">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  const category = categories.find((candidate) => candidate.id === product.category)
  const discount = getDiscountPercent(product)
  const facts: { icon: LucideIcon; label: string; value: string }[] = [
    ...(product.origin ? [{ icon: MapPin, label: 'Origin', value: product.origin }] : []),
    ...(product.roast ? [{ icon: Flame, label: 'Roast', value: titleCase(product.roast) }] : []),
    ...(product.caffeineMg !== undefined ? [{ icon: Zap, label: 'Caffeine', value: `${product.caffeineMg} mg` }] : []),
    ...(product.calories !== undefined ? [{ icon: Leaf, label: 'Calories', value: `${product.calories} kcal` }] : []),
  ]

  return (
    <article className="pt-28 pb-20">
      <div className="container-luxe">
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-espresso-500">
          <Link to="/menu" className="inline-flex items-center gap-1 hover:text-espresso-900">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Menu
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/menu?category=${product.category}`} className="hover:text-espresso-900">
            {category?.name ?? titleCase(product.category)}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="truncate text-espresso-800">
            {product.name}
          </span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <div className="relative">
              <SmartImage
                src={product.image}
                alt={product.name}
                priority
                wrapperClassName="aspect-square rounded-[2.5rem] shadow-luxe"
                sizes="(min-width: 1024px) 50vw, 100vw"
              />
              <div className="absolute top-5 left-5 flex flex-col gap-2">
                {!product.isAvailable && <Badge tone="dark">Currently unavailable</Badge>}
                {discount > 0 && <Badge tone="gold">{discount}% off</Badge>}
                {product.isBestSeller && <Badge tone="cream">Bestseller</Badge>}
              </div>
              <WishlistButton product={product} className="absolute top-5 right-5 h-12 w-12" />
            </div>
            {facts.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {facts.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="card-luxe p-4 text-center">
                    <Icon className="mx-auto h-5 w-5 text-caramel-500" aria-hidden="true" />
                    <dt className="mt-2 text-[11px] tracking-wider text-espresso-400 uppercase">{label}</dt>
                    <dd className="mt-0.5 text-sm font-semibold text-espresso-800">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div>
            <p className="eyebrow">{category?.name ?? titleCase(product.category)}</p>
            <h1 className="mt-3 text-4xl leading-tight font-semibold md:text-5xl">{product.name}</h1>
            <RatingStars rating={product.rating} reviewCount={product.reviewCount} size="md" className="mt-4" />
            <PriceTag price={getEffectiveBasePrice(product)} originalPrice={product.price} size="lg" prefix="From" className="mt-6" />
            <p className="mt-6 text-lg leading-relaxed text-espresso-600">{product.longDescription}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {product.temperatures.includes('hot') && (
                <Badge tone="amber">
                  <Flame className="h-3 w-3" aria-hidden="true" /> Hot
                </Badge>
              )}
              {product.temperatures.includes('cold') && (
                <Badge tone="blue">
                  <Snowflake className="h-3 w-3" aria-hidden="true" /> Iced
                </Badge>
              )}
              {product.tags.map((tag) => (
                <Badge key={tag}>{tag}</Badge>
              ))}
            </div>

            <div className="card-luxe mt-10 p-6 md:p-8">
              <h2 className="mb-6 text-2xl font-semibold">Make it yours</h2>
              <CustomizationPanel
                key={product.id}
                product={product}
                onSubmit={(customization, quantity) => addProductToCart(product, customization, quantity)}
              />
            </div>

            <section aria-labelledby="reviews-title" className="mt-12">
              <h2 id="reviews-title" className="text-2xl font-semibold">
                What customers say
              </h2>
              <ul className="mt-6 space-y-4">
                {reviews.map((review) => (
                  <li key={review.id} className="rounded-2xl border border-beige-200 bg-cream-50 p-5">
                    <div className="flex items-center justify-between gap-4">
                      <p className="font-semibold">{review.author}</p>
                      <time className="text-xs text-espresso-400" dateTime={review.date}>
                        {formatDate(review.date)}
                      </time>
                    </div>
                    <RatingStars rating={review.rating} className="mt-1" />
                    <p className="mt-3 text-sm text-espresso-600">{review.comment}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-24">
            <h2 id="related-title" className="mb-10 text-3xl font-semibold md:text-4xl">
              You may also like
            </h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </article>
  )
}
