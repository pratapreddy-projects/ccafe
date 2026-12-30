import type { ID, ISODateString } from './common.types'

export const COFFEE_CATEGORIES = [
  'espresso',
  'cappuccino',
  'latte',
  'americano',
  'mocha',
  'cold-coffee',
  'cold-brew',
  'frappuccino',
  'filter-coffee',
  'coffee-beans',
  'signature',
] as const

export type CoffeeCategory = (typeof COFFEE_CATEGORIES)[number]

export const COFFEE_SIZES = ['small', 'medium', 'large'] as const
export type CoffeeSize = (typeof COFFEE_SIZES)[number]

export const TEMPERATURES = ['hot', 'cold'] as const
export type Temperature = (typeof TEMPERATURES)[number]

export const MILK_TYPES = ['regular', 'skimmed', 'oat', 'almond'] as const
export type MilkType = (typeof MILK_TYPES)[number]

export const SUGAR_LEVELS = [0, 25, 50, 75, 100] as const
export type SugarLevel = (typeof SUGAR_LEVELS)[number]

export const TOPPING_IDS = [
  'whipped-cream',
  'caramel-drizzle',
  'chocolate-shavings',
  'cinnamon-dust',
  'hazelnut-syrup',
  'vanilla-syrup',
] as const
export type ToppingId = (typeof TOPPING_IDS)[number]

export type RoastLevel = 'light' | 'medium' | 'medium-dark' | 'dark'

export type ProductSort = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest' | 'name'

/** Which customisation controls a product supports. */
export interface CustomizationOptions {
  milk: boolean
  sugar: boolean
  extraShot: boolean
  toppings: ToppingId[]
}

export interface CoffeeProduct {
  id: ID
  name: string
  description: string
  longDescription: string
  image: string
  category: CoffeeCategory
  /** Base price (INR) for the smallest available size. */
  price: number
  discountPrice?: number
  rating: number
  reviewCount: number
  sizes: CoffeeSize[]
  /** Price added on top of the base price per size. */
  sizePricing: Record<CoffeeSize, number>
  /** Custom labels per size, e.g. "250 g" for beans. */
  sizeLabels?: Partial<Record<CoffeeSize, string>>
  temperatures: Temperature[]
  customization: CustomizationOptions
  isAvailable: boolean
  isFeatured: boolean
  isBestSeller: boolean
  tags: string[]
  origin?: string
  roast?: RoastLevel
  caffeineMg?: number
  calories?: number
  createdAt: ISODateString
}

export type ProductInput = Omit<CoffeeProduct, 'id' | 'createdAt' | 'rating' | 'reviewCount'>

export interface Category {
  id: CoffeeCategory
  name: string
  description: string
  image: string
  isActive: boolean
}

export type CategoryUpdate = Pick<Category, 'name' | 'description' | 'image' | 'isActive'>

export interface ProductFilters {
  search: string
  category: CoffeeCategory | 'all'
  minPrice: number | null
  maxPrice: number | null
  sort: ProductSort
  temperature: Temperature | 'all'
  onlyAvailable: boolean
}

export interface ProductReview {
  id: ID
  author: string
  rating: number
  comment: string
  date: ISODateString
}
