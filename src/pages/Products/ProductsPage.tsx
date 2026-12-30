import { Coffee, Search, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { Drawer } from '@/components/common/Drawer'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { PageHeader } from '@/components/common/PageHeader'
import { ProductFilters } from '@/components/products/ProductFilters'
import { ProductGrid } from '@/components/products/ProductGrid'
import { photo } from '@/data/images'
import {
  fetchProducts,
  resetFilters,
  selectActiveCategories,
  selectFilteredProducts,
  selectFilters,
  selectHasActiveFilters,
  selectProductsError,
  selectProductsStatus,
  setFilters,
} from '@/features/products/productsSlice'
import { useDebounce } from '@/hooks/useDebounce'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { COFFEE_CATEGORIES, type CoffeeCategory, type ProductSort } from '@/types/product.types'
import { inputClasses } from '@/utils/styles'

const SORT_OPTIONS: ReadonlyArray<{ value: ProductSort; label: string }> = [
  { value: 'featured', label: 'Featured' },
  { value: 'rating', label: 'Top rated' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest' },
  { value: 'name', label: 'Name A–Z' },
]

const isCategory = (value: string | null): value is CoffeeCategory =>
  value !== null && COFFEE_CATEGORIES.some((category) => category === value)

const isSort = (value: string): value is ProductSort => SORT_OPTIONS.some((option) => option.value === value)

export default function ProductsPage() {
  useDocumentTitle('Menu')
  const dispatch = useAppDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = useAppSelector(selectFilters)
  const products = useAppSelector(selectFilteredProducts)
  const categories = useAppSelector(selectActiveCategories)
  const status = useAppSelector(selectProductsStatus)
  const error = useAppSelector(selectProductsError)
  const hasActiveFilters = useAppSelector(selectHasActiveFilters)
  const [searchInput, setSearchInput] = useState(() => searchParams.get('q') ?? filters.search)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const debouncedSearch = useDebounce(searchInput, 250)
  const searchRef = useRef<HTMLInputElement>(null)

  const categoryParam = searchParams.get('category')
  const focusParam = searchParams.get('focus')

  // URL → Redux: deep links such as /menu?category=latte&q=vanilla
  useEffect(() => {
    if (categoryParam !== null) dispatch(setFilters({ category: isCategory(categoryParam) ? categoryParam : 'all' }))
  }, [dispatch, categoryParam])

  useEffect(() => {
    if (focusParam === 'search') searchRef.current?.focus()
  }, [focusParam])

  useEffect(() => {
    dispatch(setFilters({ search: debouncedSearch }))
  }, [dispatch, debouncedSearch])

  // Redux → URL: keep the address bar shareable.
  useEffect(() => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (filters.category === 'all') next.delete('category')
        else next.set('category', filters.category)
        if (filters.search) next.set('q', filters.search)
        else next.delete('q')
        next.delete('focus')
        return next.toString() === current.toString() ? current : next
      },
      { replace: true },
    )
  }, [filters.category, filters.search, setSearchParams])

  const activeCategory = categories.find((category) => category.id === filters.category)
  const isLoading = status === 'idle' || (status === 'loading' && products.length === 0)

  return (
    <>
      <PageHeader
        eyebrow="Our menu"
        title={activeCategory ? activeCategory.name : 'Crafted for every mood'}
        description={activeCategory?.description ?? 'Search, filter and customise more than thirty hand-crafted coffees, cold brews and freshly roasted beans.'}
        image={activeCategory?.image ?? photo('interiorBar', 1600)}
      />

      <div className="container-luxe py-12 md:py-16">
        <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center">
          <div className="relative flex-1">
            <label htmlFor="menu-search" className="sr-only">
              Search coffees
            </label>
            <Search className="pointer-events-none absolute top-1/2 left-5 h-5 w-5 -translate-y-1/2 text-espresso-400" aria-hidden="true" />
            <input
              ref={searchRef}
              id="menu-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search cappuccino, cold brew, vanilla…"
              className={inputClasses(false, 'h-14 rounded-full pr-12 pl-14 text-base shadow-soft')}
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-4 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-espresso-500 hover:bg-beige-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex w-full items-center gap-3 md:w-auto">
            <Button
              variant="outline"
              className="lg:hidden"
              onClick={() => setFiltersOpen(true)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Filters{hasActiveFilters ? ' •' : ''}
            </Button>
            <label htmlFor="menu-sort" className="sr-only">
              Sort by
            </label>
            <select
              id="menu-sort"
              value={filters.sort}
              onChange={(event) => {
                if (isSort(event.target.value)) dispatch(setFilters({ sort: event.target.value }))
              }}
              className={inputClasses(false, 'h-11 min-w-0 flex-1 rounded-full md:w-56 md:flex-none')}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside aria-label="Filters" className="hidden lg:block">
            <div className="sticky top-28">
              <ProductFilters />
            </div>
          </aside>

          <section aria-labelledby="results-heading">
            <h2 id="results-heading" className="sr-only">
              Results
            </h2>
            <p className="mb-6 text-sm text-espresso-500" aria-live="polite">
              {isLoading ? 'Loading the menu…' : `${products.length} coffee${products.length === 1 ? '' : 's'} found`}
            </p>
            {status === 'failed' && error ? (
              <ErrorState message={error} onRetry={() => void dispatch(fetchProducts())} />
            ) : !isLoading && products.length === 0 ? (
              <EmptyState
                icon={Coffee}
                title="No coffees match your filters"
                description="Try a different search term or clear some filters to see more of our menu."
                action={
                  <Button
                    variant="dark"
                    onClick={() => {
                      setSearchInput('')
                      dispatch(resetFilters())
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <ProductGrid products={products} isLoading={isLoading} className="xl:grid-cols-3" />
            )}
          </section>
        </div>
      </div>

      <Drawer
        isOpen={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filters"
        side="left"
        footer={
          <Button className="w-full" onClick={() => setFiltersOpen(false)}>
            Show {products.length} result{products.length === 1 ? '' : 's'}
          </Button>
        }
      >
        <ProductFilters />
      </Drawer>
    </>
  )
}
