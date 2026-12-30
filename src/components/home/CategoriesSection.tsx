import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Skeleton } from '@/components/common/Skeleton'
import { SmartImage } from '@/components/common/SmartImage'
import { selectActiveCategories, selectCategoriesStatus, selectCategoryCounts, setFilters } from '@/features/products/productsSlice'
import { cn } from '@/utils/cn'

export function CategoriesSection() {
  const dispatch = useAppDispatch()
  const categories = useAppSelector(selectActiveCategories)
  const counts = useAppSelector(selectCategoryCounts)
  const status = useAppSelector(selectCategoriesStatus)
  // The featured tile occupies 4 cells; when the last desktop row would be half empty, widen its two tiles.
  const widenLastRow = (categories.length + 3) % 4 === 2
  const isWide = (index: number) => widenLastRow && index >= categories.length - 2

  return (
    <section id="categories" aria-labelledby="categories-title" className="scroll-mt-24 bg-espresso-950 py-20 md:py-28">
      <div className="container-luxe">
        <SectionHeading
          id="categories-title"
          eyebrow="Explore the menu"
          title={
            <>
              Find your <span className="text-gradient-gold italic">perfect brew</span>
            </>
          }
          description="Eleven ways to fall in love with coffee — from a fierce ristretto to an 18-hour cold brew."
          tone="light"
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {status !== 'succeeded' && categories.length === 0
            ? Array.from({ length: 8 }, (_, index) => <Skeleton key={index} className="aspect-square bg-espresso-800!" />)
            : categories.map((category, index) => (
                <motion.div
                  key={category.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: (index % 4) * 0.08, duration: 0.5 }}
                  className={cn(index === 0 && 'md:col-span-2 md:row-span-2', isWide(index) && 'lg:col-span-2')}
                >
                  <Link
                    to={`/menu?category=${category.id}`}
                    onClick={() => dispatch(setFilters({ category: category.id }))}
                    className="group relative block h-full overflow-hidden rounded-3xl"
                  >
                    <SmartImage
                      src={category.image}
                      alt=""
                      wrapperClassName={cn('aspect-square h-full', isWide(index) && 'lg:aspect-[2/1]')}
                      className="transition-transform duration-700 group-hover:scale-110"
                      sizes={index === 0 ? '(min-width: 768px) 50vw, 50vw' : '(min-width: 1024px) 25vw, 50vw'}
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-espresso-950/90 via-espresso-950/20 to-transparent" aria-hidden="true" />
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 md:p-6">
                      <div>
                        <h3 className={cn('font-semibold text-cream-50', index === 0 ? 'text-2xl md:text-4xl' : 'text-lg md:text-xl')}>
                          {category.name}
                        </h3>
                        <p className="mt-1 text-xs text-cream-200/70">{counts[category.id] ?? 0} drinks</p>
                        {index === 0 && <p className="mt-3 hidden max-w-sm text-sm text-cream-200/80 md:block">{category.description}</p>}
                      </div>
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gold-400 text-espresso-950 opacity-0 transition duration-500 group-hover:opacity-100">
                        <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  )
}
