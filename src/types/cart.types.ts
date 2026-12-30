import type { ID, ISODateString } from './common.types'
import type { CoffeeSize, MilkType, SugarLevel, Temperature, ToppingId } from './product.types'

export interface CoffeeCustomization {
  size: CoffeeSize
  /** `null` for products without a serving temperature (e.g. beans). */
  temperature: Temperature | null
  milkType: MilkType | null
  sugarLevel: SugarLevel | null
  extraShots: number
  toppings: ToppingId[]
}

export interface CartItem extends CoffeeCustomization {
  /** Deterministic key derived from product + customisation. */
  id: ID
  productId: ID
  name: string
  image: string
  quantity: number
  /** Final price of one unit including customisation. */
  unitPrice: number
  /** Unit price before product discount, used to compute savings. */
  originalUnitPrice: number
}

export type CouponType = 'percentage' | 'flat'

export interface Coupon {
  id: ID
  code: string
  description: string
  type: CouponType
  value: number
  minOrderValue: number
  maxDiscount?: number
  expiresAt: ISODateString
  isActive: boolean
  usageLimit?: number
  usedCount: number
}

export type CouponInput = Omit<Coupon, 'id' | 'usedCount'>

export type AppliedCoupon = Pick<
  Coupon,
  'code' | 'description' | 'type' | 'value' | 'minOrderValue' | 'maxDiscount'
>

export interface CartTotals {
  itemCount: number
  subtotal: number
  productSavings: number
  couponDiscount: number
  /** True when a coupon is applied but the subtotal no longer qualifies. */
  couponIneligible: boolean
  tax: number
  deliveryCharge: number
  total: number
}
