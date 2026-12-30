import type { CoffeeSize, MilkType, SugarLevel, ToppingId } from '@/types/product.types'

export const CURRENCY = 'INR'
export const TAX_RATE = 0.05
export const DELIVERY_FEE = 49
export const FREE_DELIVERY_THRESHOLD = 999
export const EXTRA_SHOT_PRICE = 40
export const MAX_EXTRA_SHOTS = 3
export const MAX_ITEM_QUANTITY = 20

export const SIZE_LABELS: Record<CoffeeSize, string> = {
  small: 'Small · 240 ml',
  medium: 'Medium · 350 ml',
  large: 'Large · 470 ml',
}

export interface MilkOption {
  id: MilkType
  label: string
  price: number
}

export const MILK_OPTIONS: readonly MilkOption[] = [
  { id: 'regular', label: 'Regular', price: 0 },
  { id: 'skimmed', label: 'Skimmed', price: 0 },
  { id: 'oat', label: 'Oat', price: 45 },
  { id: 'almond', label: 'Almond', price: 50 },
]

export interface ToppingOption {
  id: ToppingId
  label: string
  price: number
}

export const TOPPING_OPTIONS: readonly ToppingOption[] = [
  { id: 'whipped-cream', label: 'Whipped Cream', price: 35 },
  { id: 'caramel-drizzle', label: 'Caramel Drizzle', price: 30 },
  { id: 'chocolate-shavings', label: 'Chocolate Shavings', price: 30 },
  { id: 'cinnamon-dust', label: 'Cinnamon Dust', price: 15 },
  { id: 'hazelnut-syrup', label: 'Hazelnut Syrup', price: 40 },
  { id: 'vanilla-syrup', label: 'Vanilla Syrup', price: 40 },
]

export const SUGAR_LABELS: Record<SugarLevel, string> = {
  0: 'No sugar',
  25: '25%',
  50: '50%',
  75: '75%',
  100: '100%',
}
