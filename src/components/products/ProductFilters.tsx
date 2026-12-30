import { RotateCcw } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import {
  resetFilters,
  selectActiveCategories,
  selectFilters,
  selectHasActiveFilters,
  selectPriceBounds,
  setFilters,
} from '@/features/products/productsSlice'
import type { CoffeeCategory, Temperature } from '@/types/product.types'
import { cn } from '@/utils/cn'
import { inputClasses } from '@/utils/styles'

const PRICE_PRESETS = [
  { label: 'Under ₹200', min: null, max: 199 },
  { label: '₹200 – ₹300', min: 200, max: 300 },
  { label: '₹300 & above', min: 300, max: null },
] as const

const TEMPERATURE_OPTIONS: ReadonlyArray<{ value: Temperature | 'all'; label: string }> = [
  { value: 'all', label: 'Any' },
  { value: 'hot', label: 'Hot' },
  { value: 'cold', label: 'Iced' },
]

const parsePrice = (value: string): number | null => {
  if (value.trim() === '') return null
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

export function ProductFilters({ className }: { className?: string }) {
  const dispatch = useAppDispatch()
  const filters = useAppSelector(selectFilters)
  const categories = useAppSelector(selectActiveCategories)
  const bounds = useAppSelector(selectPriceBounds)
  const hasActiveFilters = useAppSelector(selectHasActiveFilters)

  const selectCategory = (category: CoffeeCategory | 'all') => dispatch(setFilters({ category }))

  return (
    <div className={cn('space-y-8', className)}>
      <section aria-labelledby="filter-category">
        <h3 id="filter-category" className="mb-3 font-sans text-xs font-semibold tracking-[0.2em] text-espresso-500 uppercase">
          Category
        </h3>
        <ul className="space-y-1">
          {[{ id: 'all' as const, name: 'All coffee' }, ...categories].map((category) => (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => selectCategory(category.id)}
                aria-pressed={filters.category === category.id}
                className={cn(
                  'w-full rounded-xl px-3 py-2 text-left text-sm transition',
                  filters.category === category.id
                    ? 'bg-espresso-900 font-semibold text-cream-50'
                    : 'text-espresso-700 hover:bg-beige-100',
                )}
              >
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="filter-price">
        <h3 id="filter-price" className="mb-3 font-sans text-xs font-semibold tracking-[0.2em] text-espresso-500 uppercase">
          Price (₹)
        </h3>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="min-price">
            Minimum price
          </label>
          <input
            id="min-price"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={`Min ${bounds.min}`}
            value={filters.minPrice ?? ''}
            onChange={(event) => dispatch(setFilters({ minPrice: parsePrice(event.target.value) }))}
            className={inputClasses(false, 'py-2')}
          />
          <span className="text-espresso-400" aria-hidden="true">
            –
          </span>
          <label className="sr-only" htmlFor="max-price">
            Maximum price
          </label>
          <input
            id="max-price"
            type="number"
            inputMode="numeric"
            min={0}
            placeholder={`Max ${bounds.max}`}
            value={filters.maxPrice ?? ''}
            onChange={(event) => dispatch(setFilters({ maxPrice: parsePrice(event.target.value) }))}
            className={inputClasses(false, 'py-2')}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PRICE_PRESETS.map((preset) => {
            const active = filters.minPrice === preset.min && filters.maxPrice === preset.max
            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={active}
                onClick={() => dispatch(setFilters(active ? { minPrice: null, maxPrice: null } : { minPrice: preset.min, maxPrice: preset.max }))}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                  active ? 'border-espresso-900 bg-espresso-900 text-cream-50' : 'border-beige-300 text-espresso-600 hover:border-espresso-500',
                )}
              >
                {preset.label}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="filter-temperature">
        <h3 id="filter-temperature" className="mb-3 font-sans text-xs font-semibold tracking-[0.2em] text-espresso-500 uppercase">
          Temperature
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {TEMPERATURE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filters.temperature === option.value}
              onClick={() => dispatch(setFilters({ temperature: option.value }))}
              className={cn(
                'rounded-xl border px-2 py-2 text-sm transition',
                filters.temperature === option.value
                  ? 'border-espresso-900 bg-espresso-900 text-cream-50'
                  : 'border-beige-300 text-espresso-700 hover:border-espresso-500',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      <label className="flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-beige-200 bg-cream-50 px-4 py-3">
        <span className="text-sm font-medium text-espresso-700">Available now only</span>
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          onChange={(event) => dispatch(setFilters({ onlyAvailable: event.target.checked }))}
          className="h-5 w-5 accent-espresso-800"
        />
      </label>

      {hasActiveFilters && (
        <Button variant="outline" size="sm" className="w-full" onClick={() => dispatch(resetFilters())} leftIcon={<RotateCcw className="h-4 w-4" />}>
          Clear all filters
        </Button>
      )}
    </div>
  )
}
