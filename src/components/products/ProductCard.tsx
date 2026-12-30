import { motion } from 'framer-motion'
import { Flame, Plus, Snowflake, SlidersHorizontal } from 'lucide-react'
import { memo } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/common/Badge'
import { PriceTag } from '@/components/common/PriceTag'
import { RatingStars } from '@/components/common/RatingStars'
import { SmartImage } from '@/components/common/SmartImage'
import { useProductActions } from '@/hooks/useProductActions'
import type { CoffeeProduct } from '@/types/product.types'
import { titleCase } from '@/utils/format'
import { getDiscountPercent, getEffectiveBasePrice } from '@/utils/pricing'
import { WishlistButton } from './WishlistButton'

function ProductCardComponent({ product }: { product: CoffeeProduct }) {
  const { addProductToCart, customize } = useProductActions()
  const discount = getDiscountPercent(product)
  const price = getEffectiveBasePrice(product)
  const hasOptions =
    product.sizes.length > 1 ||
    product.temperatures.length > 1 ||
    product.customization.milk ||
    product.customization.sugar ||
    product.customization.extraShot ||
    product.customization.toppings.length > 0

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="group card-luxe relative flex h-full flex-col overflow-hidden p-3 transition-shadow duration-500 hover:shadow-luxe"
    >
      <div className="relative">
        <Link to={`/product/${product.id}`} aria-label={`View ${product.name}`} className="block overflow-hidden rounded-2xl">
          <SmartImage
            src={product.image}
            alt={product.name}
            wrapperClassName="aspect-4/5 rounded-2xl"
            className="transition-transform duration-700 group-hover:scale-110"
            sizes="(min-width: 1280px) 22vw, (min-width: 768px) 30vw, 90vw"
          />
          <div className="pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-t from-espresso-950/50 via-transparent to-transparent opacity-80" />
        </Link>
        <div className="absolute top-3 left-3 flex flex-col items-start gap-2">
          {!product.isAvailable && <Badge tone="dark">Sold out</Badge>}
          {discount > 0 && <Badge tone="gold">{discount}% off</Badge>}
          {product.isBestSeller && <Badge tone="cream">Bestseller</Badge>}
        </div>
        <WishlistButton product={product} className="absolute top-3 right-3" />
        <div className="absolute bottom-3 left-3 flex gap-1.5" aria-label="Serving temperatures">
          {product.temperatures.includes('hot') && (
            <span className="grid h-7 w-7 place-items-center rounded-full bg-cream-50/90 text-caramel-600" title="Served hot">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Hot</span>
            </span>
          )}
          {product.temperatures.includes('cold') && (
            <span className="grid h-7 w-7 place-items-center rounded-full bg-cream-50/90 text-sky-600" title="Served iced">
              <Snowflake className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Iced</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-4 pb-1">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-caramel-500 uppercase">{titleCase(product.category)}</p>
        <h3 className="mt-1 text-xl leading-snug font-semibold">
          <Link to={`/product/${product.id}`} className="transition hover:text-caramel-600">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-espresso-500">{product.description}</p>
        <RatingStars rating={product.rating} reviewCount={product.reviewCount} className="mt-3" />
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <PriceTag price={price} originalPrice={product.price} size="md" />
          <div className="flex gap-2">
            {hasOptions && (
              <button
                type="button"
                onClick={() => customize(product.id)}
                disabled={!product.isAvailable}
                aria-label={`Customise ${product.name}`}
                className="grid h-10 w-10 place-items-center rounded-full border border-beige-300 text-espresso-700 transition hover:border-espresso-800 hover:bg-espresso-900 hover:text-cream-50 disabled:opacity-40"
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => addProductToCart(product)}
              disabled={!product.isAvailable}
              aria-label={`Add ${product.name} to cart`}
              className="grid h-10 w-10 place-items-center rounded-full bg-espresso-900 text-cream-50 shadow-soft transition hover:bg-gold-400 hover:text-espresso-950 disabled:opacity-40"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}

export const ProductCard = memo(ProductCardComponent)
