import {
  DELIVERY_FEE,
  EXTRA_SHOT_PRICE,
  FREE_DELIVERY_THRESHOLD,
  MILK_OPTIONS,
  TAX_RATE,
  TOPPING_OPTIONS,
} from '@/constants/pricing'
import type { AppliedCoupon, CartItem, CartTotals, CoffeeCustomization } from '@/types/cart.types'
import type { OrderType } from '@/types/order.types'
import type { CoffeeProduct } from '@/types/product.types'

const round = (value: number): number => Math.round(value * 100) / 100

export const getEffectiveBasePrice = (product: Pick<CoffeeProduct, 'price' | 'discountPrice'>): number =>
  product.discountPrice !== undefined && product.discountPrice > 0 && product.discountPrice < product.price
    ? product.discountPrice
    : product.price

export const getDiscountPercent = (product: Pick<CoffeeProduct, 'price' | 'discountPrice'>): number => {
  const effective = getEffectiveBasePrice(product)
  return effective < product.price ? Math.round(((product.price - effective) / product.price) * 100) : 0
}

const getCustomizationExtras = (customization: CoffeeCustomization, product: CoffeeProduct): number => {
  const sizeDelta = product.sizePricing[customization.size]
  const milkPrice = MILK_OPTIONS.find((option) => option.id === customization.milkType)?.price ?? 0
  const shotPrice = customization.extraShots * EXTRA_SHOT_PRICE
  const toppingPrice = customization.toppings.reduce(
    (sum, id) => sum + (TOPPING_OPTIONS.find((option) => option.id === id)?.price ?? 0),
    0,
  )
  return sizeDelta + milkPrice + shotPrice + toppingPrice
}

export const calculateUnitPrice = (product: CoffeeProduct, customization: CoffeeCustomization): number =>
  round(getEffectiveBasePrice(product) + getCustomizationExtras(customization, product))

export const calculateOriginalUnitPrice = (product: CoffeeProduct, customization: CoffeeCustomization): number =>
  round(product.price + getCustomizationExtras(customization, product))

export const getDefaultCustomization = (product: CoffeeProduct): CoffeeCustomization => ({
  size: product.sizes.includes('medium') ? 'medium' : (product.sizes[0] ?? 'small'),
  temperature: product.temperatures[0] ?? null,
  milkType: product.customization.milk ? 'regular' : null,
  sugarLevel: product.customization.sugar ? 50 : null,
  extraShots: 0,
  toppings: [],
})

/** Deterministic id so identical customisations merge into a single cart line. */
export const buildCartItemId = (productId: string, customization: CoffeeCustomization): string =>
  [
    productId,
    customization.size,
    customization.temperature ?? 'na',
    customization.milkType ?? 'na',
    customization.sugarLevel ?? 'na',
    customization.extraShots,
    [...customization.toppings].sort().join('+') || 'none',
  ].join('|')

export const createCartItem = (
  product: CoffeeProduct,
  customization: CoffeeCustomization,
  quantity: number,
): CartItem => ({
  ...customization,
  toppings: [...customization.toppings],
  id: buildCartItemId(product.id, customization),
  productId: product.id,
  name: product.name,
  image: product.image,
  quantity,
  unitPrice: calculateUnitPrice(product, customization),
  originalUnitPrice: calculateOriginalUnitPrice(product, customization),
})

export const isCouponEligible = (coupon: AppliedCoupon, subtotal: number): boolean => subtotal >= coupon.minOrderValue

export const calculateCouponDiscount = (coupon: AppliedCoupon | null, subtotal: number): number => {
  if (!coupon || !isCouponEligible(coupon, subtotal)) return 0
  const raw = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value
  const capped = coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw
  return round(Math.min(capped, subtotal))
}

export const calculateDeliveryCharge = (orderType: OrderType, discountedSubtotal: number): number => {
  if (orderType !== 'delivery' || discountedSubtotal <= 0) return 0
  return discountedSubtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE
}

export const calculateCartTotals = (
  items: readonly CartItem[],
  coupon: AppliedCoupon | null,
  orderType: OrderType,
): CartTotals => {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0)
  const subtotal = round(items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0))
  const productSavings = round(
    items.reduce((sum, item) => sum + Math.max(0, item.originalUnitPrice - item.unitPrice) * item.quantity, 0),
  )
  const couponDiscount = calculateCouponDiscount(coupon, subtotal)
  const discounted = Math.max(0, subtotal - couponDiscount)
  const tax = round(discounted * TAX_RATE)
  const deliveryCharge = calculateDeliveryCharge(orderType, discounted)
  return {
    itemCount,
    subtotal,
    productSavings,
    couponDiscount,
    couponIneligible: coupon !== null && !isCouponEligible(coupon, subtotal),
    tax,
    deliveryCharge,
    total: round(discounted + tax + deliveryCharge),
  }
}

export const estimatePrepMinutes = (items: readonly CartItem[]): number => {
  const units = items.reduce((sum, item) => sum + item.quantity, 0)
  return Math.min(35, 8 + units * 2)
}

export const describeCustomization = (item: CoffeeCustomization, sizeLabel?: string): string[] => {
  const parts: string[] = [sizeLabel ?? item.size.charAt(0).toUpperCase() + item.size.slice(1)]
  if (item.temperature) parts.push(item.temperature === 'hot' ? 'Hot' : 'Iced')
  if (item.milkType) parts.push(`${MILK_OPTIONS.find((m) => m.id === item.milkType)?.label ?? item.milkType} milk`)
  if (item.sugarLevel !== null) parts.push(item.sugarLevel === 0 ? 'No sugar' : `${item.sugarLevel}% sugar`)
  if (item.extraShots > 0) parts.push(`+${item.extraShots} shot${item.extraShots > 1 ? 's' : ''}`)
  item.toppings.forEach((id) => {
    const topping = TOPPING_OPTIONS.find((option) => option.id === id)
    if (topping) parts.push(topping.label)
  })
  return parts
}
