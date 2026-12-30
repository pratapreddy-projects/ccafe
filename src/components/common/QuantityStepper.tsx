import { Minus, Plus } from 'lucide-react'
import { MAX_ITEM_QUANTITY } from '@/constants/pricing'
import { cn } from '@/utils/cn'

interface QuantityStepperProps {
  value: number
  onIncrement: () => void
  onDecrement: () => void
  min?: number
  max?: number
  size?: 'sm' | 'md'
  label?: string
}

export function QuantityStepper({
  value,
  onIncrement,
  onDecrement,
  min = 1,
  max = MAX_ITEM_QUANTITY,
  size = 'md',
  label = 'Quantity',
}: QuantityStepperProps) {
  const buttonSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'
  return (
    <fieldset className="inline-flex items-center rounded-full border border-beige-300 bg-cream-50 p-1">
      <legend className="sr-only">{label}</legend>
      <button
        type="button"
        onClick={onDecrement}
        disabled={value <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
        className={cn(buttonSize, 'grid place-items-center rounded-full text-espresso-700 transition hover:bg-beige-100 disabled:opacity-40')}
      >
        <Minus className="h-4 w-4" />
      </button>
      <output aria-live="polite" className={cn('min-w-8 text-center font-semibold', size === 'sm' ? 'text-sm' : 'text-base')}>
        {value}
      </output>
      <button
        type="button"
        onClick={onIncrement}
        disabled={value >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
        className={cn(buttonSize, 'grid place-items-center rounded-full text-espresso-700 transition hover:bg-beige-100 disabled:opacity-40')}
      >
        <Plus className="h-4 w-4" />
      </button>
    </fieldset>
  )
}
