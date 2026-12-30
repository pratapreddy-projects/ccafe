import { Flame, ShoppingBag, Snowflake } from 'lucide-react'
import { useReducer, type ReactNode } from 'react'
import { Button } from '@/components/common/Button'
import { QuantityStepper } from '@/components/common/QuantityStepper'
import { EXTRA_SHOT_PRICE, MAX_EXTRA_SHOTS, MILK_OPTIONS, SIZE_LABELS, SUGAR_LABELS, TOPPING_OPTIONS } from '@/constants/pricing'
import type { CoffeeCustomization } from '@/types/cart.types'
import { SUGAR_LEVELS, type CoffeeProduct, type CoffeeSize, type MilkType, type SugarLevel, type Temperature, type ToppingId } from '@/types/product.types'
import { cn } from '@/utils/cn'
import { formatCurrency } from '@/utils/format'
import { calculateUnitPrice, getDefaultCustomization } from '@/utils/pricing'

interface PanelState {
  customization: CoffeeCustomization
  quantity: number
}

type PanelAction =
  | { type: 'size'; value: CoffeeSize }
  | { type: 'temperature'; value: Temperature }
  | { type: 'milk'; value: MilkType }
  | { type: 'sugar'; value: SugarLevel }
  | { type: 'shots'; value: number }
  | { type: 'topping'; value: ToppingId }
  | { type: 'quantity'; value: number }

const reducer = (state: PanelState, action: PanelAction): PanelState => {
  const { customization } = state
  switch (action.type) {
    case 'size':
      return { ...state, customization: { ...customization, size: action.value } }
    case 'temperature':
      return { ...state, customization: { ...customization, temperature: action.value } }
    case 'milk':
      return { ...state, customization: { ...customization, milkType: action.value } }
    case 'sugar':
      return { ...state, customization: { ...customization, sugarLevel: action.value } }
    case 'shots':
      return { ...state, customization: { ...customization, extraShots: Math.max(0, Math.min(MAX_EXTRA_SHOTS, action.value)) } }
    case 'topping': {
      const has = customization.toppings.includes(action.value)
      const toppings = has ? customization.toppings.filter((id) => id !== action.value) : [...customization.toppings, action.value]
      return { ...state, customization: { ...customization, toppings } }
    }
    case 'quantity':
      return { ...state, quantity: Math.max(1, action.value) }
  }
}

function OptionGroup({ legend, children, hint }: { legend: string; children: ReactNode; hint?: string }) {
  return (
    <fieldset className="space-y-3">
      <legend className="flex w-full items-center justify-between text-sm font-semibold text-espresso-800">
        <span>{legend}</span>
        {hint && <span className="text-xs font-normal text-espresso-400">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  )
}

function Choice({
  name,
  checked,
  onChange,
  children,
  type = 'radio',
  disabled,
  className,
}: {
  name: string
  checked: boolean
  onChange: () => void
  children: ReactNode
  type?: 'radio' | 'checkbox'
  disabled?: boolean
  className?: string
}) {
  return (
    <label
      className={cn(
        'relative flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-3 py-2.5 text-sm transition',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold-400',
        checked
          ? 'border-espresso-900 bg-espresso-900 text-cream-50 shadow-soft'
          : 'border-beige-300 bg-cream-50 text-espresso-700 hover:border-espresso-400',
        disabled && 'cursor-not-allowed opacity-40',
        className,
      )}
    >
      <input type={type} name={name} checked={checked} onChange={onChange} disabled={disabled} className="sr-only" />
      {children}
    </label>
  )
}

interface CustomizationPanelProps {
  product: CoffeeProduct
  initialCustomization?: CoffeeCustomization
  initialQuantity?: number
  submitLabel?: string
  /** Pins the price/submit bar to the bottom of a scrolling dialog. */
  stickyFooter?: boolean
  onSubmit: (customization: CoffeeCustomization, quantity: number) => void
}

export function CustomizationPanel({
  product,
  initialCustomization,
  initialQuantity = 1,
  submitLabel = 'Add to cart',
  stickyFooter = false,
  onSubmit,
}: CustomizationPanelProps) {
  const [state, dispatch] = useReducer(reducer, {
    customization: initialCustomization ?? getDefaultCustomization(product),
    quantity: initialQuantity,
  })
  const { customization, quantity } = state
  const unitPrice = calculateUnitPrice(product, customization)
  const fieldName = (suffix: string) => `${product.id}-${suffix}`

  return (
    <form
      className="space-y-7"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(customization, quantity)
      }}
    >
      <OptionGroup legend="Size">
        <div className={cn('grid gap-2', product.sizes.length >= 3 ? 'grid-cols-3' : 'grid-cols-2')}>
          {product.sizes.map((size) => (
            <Choice key={size} name={fieldName('size')} checked={customization.size === size} onChange={() => dispatch({ type: 'size', value: size })} className="flex-col gap-0.5 py-3">
              <span className="font-semibold">{product.sizeLabels?.[size] ?? SIZE_LABELS[size].split(' · ')[0]}</span>
              <span className="text-xs opacity-70">
                {product.sizeLabels?.[size] ? '' : `${SIZE_LABELS[size].split(' · ')[1]} · `}
                {product.sizePricing[size] > 0 ? `+${formatCurrency(product.sizePricing[size])}` : 'Base'}
              </span>
            </Choice>
          ))}
        </div>
      </OptionGroup>

      {product.temperatures.length > 0 && (
        <OptionGroup legend="Temperature" hint={product.temperatures.length === 1 ? 'Only served this way' : undefined}>
          <div className="grid grid-cols-2 gap-2">
            {(['hot', 'cold'] as const).map((temperature) => (
              <Choice
                key={temperature}
                name={fieldName('temperature')}
                checked={customization.temperature === temperature}
                disabled={!product.temperatures.includes(temperature)}
                onChange={() => dispatch({ type: 'temperature', value: temperature })}
              >
                {temperature === 'hot' ? <Flame className="h-4 w-4" aria-hidden="true" /> : <Snowflake className="h-4 w-4" aria-hidden="true" />}
                {temperature === 'hot' ? 'Hot' : 'Iced'}
              </Choice>
            ))}
          </div>
        </OptionGroup>
      )}

      {product.customization.milk && (
        <OptionGroup legend="Milk">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {MILK_OPTIONS.map((milk) => (
              <Choice
                key={milk.id}
                name={fieldName('milk')}
                checked={customization.milkType === milk.id}
                onChange={() => dispatch({ type: 'milk', value: milk.id })}
                className="flex-col gap-0.5"
              >
                <span className="font-medium">{milk.label}</span>
                <span className="text-xs opacity-70">{milk.price > 0 ? `+${formatCurrency(milk.price)}` : 'Free'}</span>
              </Choice>
            ))}
          </div>
        </OptionGroup>
      )}

      {product.customization.sugar && (
        <OptionGroup legend="Sugar level">
          <div className="grid grid-cols-5 gap-2">
            {SUGAR_LEVELS.map((level) => (
              <Choice
                key={level}
                name={fieldName('sugar')}
                checked={customization.sugarLevel === level}
                onChange={() => dispatch({ type: 'sugar', value: level })}
                className="px-1 text-xs sm:text-sm"
              >
                {level === 0 ? 'None' : SUGAR_LABELS[level]}
              </Choice>
            ))}
          </div>
        </OptionGroup>
      )}

      {product.customization.extraShot && (
        <OptionGroup legend="Extra espresso shot" hint={`+${formatCurrency(EXTRA_SHOT_PRICE)} each`}>
          <QuantityStepper
            label="Extra shots"
            value={customization.extraShots}
            min={0}
            max={MAX_EXTRA_SHOTS}
            onIncrement={() => dispatch({ type: 'shots', value: customization.extraShots + 1 })}
            onDecrement={() => dispatch({ type: 'shots', value: customization.extraShots - 1 })}
          />
        </OptionGroup>
      )}

      {product.customization.toppings.length > 0 && (
        <OptionGroup legend="Toppings & syrups" hint="Choose any">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {TOPPING_OPTIONS.filter((topping) => product.customization.toppings.includes(topping.id)).map((topping) => (
              <Choice
                key={topping.id}
                type="checkbox"
                name={fieldName(`topping-${topping.id}`)}
                checked={customization.toppings.includes(topping.id)}
                onChange={() => dispatch({ type: 'topping', value: topping.id })}
                className="justify-between"
              >
                <span>{topping.label}</span>
                <span className="text-xs opacity-70">+{formatCurrency(topping.price)}</span>
              </Choice>
            ))}
          </div>
        </OptionGroup>
      )}

      <div
        className={cn(
          'flex flex-wrap items-center justify-between gap-4 border-t border-beige-200 pt-5',
          stickyFooter && 'sticky bottom-0 -mx-6 -mb-6 bg-cream-50/95 px-6 pb-6 backdrop-blur',
        )}
      >
        <QuantityStepper
          value={quantity}
          onIncrement={() => dispatch({ type: 'quantity', value: quantity + 1 })}
          onDecrement={() => dispatch({ type: 'quantity', value: quantity - 1 })}
        />
        <div className="flex flex-1 items-center justify-end gap-4">
          <div className="text-right">
            <p className="text-xs text-espresso-400">{formatCurrency(unitPrice)} each</p>
            <p className="font-display text-2xl font-semibold" aria-live="polite">
              {formatCurrency(unitPrice * quantity)}
            </p>
          </div>
          <Button type="submit" size="lg" disabled={!product.isAvailable} leftIcon={<ShoppingBag className="h-5 w-5" />}>
            {product.isAvailable ? submitLabel : 'Unavailable'}
          </Button>
        </div>
      </div>
    </form>
  )
}
