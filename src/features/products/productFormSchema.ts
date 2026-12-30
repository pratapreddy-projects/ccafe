import { z } from 'zod'
import {
  COFFEE_CATEGORIES,
  COFFEE_SIZES,
  TEMPERATURES,
  TOPPING_IDS,
  type CoffeeProduct,
  type ProductInput,
} from '@/types/product.types'

const money = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount')
const optionalMoney = z.string().trim().regex(/^(\d+(\.\d{1,2})?)?$/, 'Enter a valid amount')

export const productFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Name is required').max(80),
    description: z.string().trim().min(10, 'Add a short description (10+ characters)').max(200),
    longDescription: z.string().trim().max(1000),
    image: z.url('Enter a valid image URL'),
    category: z.enum(COFFEE_CATEGORIES),
    price: money,
    discountPrice: optionalMoney,
    mediumDelta: money,
    largeDelta: money,
    sizes: z.array(z.enum(COFFEE_SIZES)).min(1, 'Select at least one size'),
    temperatures: z.array(z.enum(TEMPERATURES)),
    milk: z.boolean(),
    sugar: z.boolean(),
    extraShot: z.boolean(),
    toppings: z.array(z.enum(TOPPING_IDS)),
    isAvailable: z.boolean(),
    isFeatured: z.boolean(),
    isBestSeller: z.boolean(),
    tags: z.string().max(200),
    origin: z.string().trim().max(80),
    roast: z.enum(['', 'light', 'medium', 'medium-dark', 'dark']),
  })
  .superRefine((values, ctx) => {
    const price = Number(values.price)
    if (price <= 0) ctx.addIssue({ code: 'custom', path: ['price'], message: 'Price must be greater than zero' })
    if (values.discountPrice && Number(values.discountPrice) >= price) {
      ctx.addIssue({ code: 'custom', path: ['discountPrice'], message: 'Discount price must be lower than the price' })
    }
  })

export type ProductFormValues = z.infer<typeof productFormSchema>

export const toProductFormValues = (product?: CoffeeProduct): ProductFormValues => ({
  name: product?.name ?? '',
  description: product?.description ?? '',
  longDescription: product?.longDescription ?? '',
  image: product?.image ?? '',
  category: product?.category ?? 'latte',
  price: product ? String(product.price) : '',
  discountPrice: product?.discountPrice !== undefined ? String(product.discountPrice) : '',
  mediumDelta: String(product?.sizePricing.medium ?? 40),
  largeDelta: String(product?.sizePricing.large ?? 80),
  sizes: product?.sizes ?? ['small', 'medium', 'large'],
  temperatures: product?.temperatures ?? ['hot', 'cold'],
  milk: product?.customization.milk ?? true,
  sugar: product?.customization.sugar ?? true,
  extraShot: product?.customization.extraShot ?? true,
  toppings: product?.customization.toppings ?? [],
  isAvailable: product?.isAvailable ?? true,
  isFeatured: product?.isFeatured ?? false,
  isBestSeller: product?.isBestSeller ?? false,
  tags: product?.tags.join(', ') ?? '',
  origin: product?.origin ?? '',
  roast: product?.roast ?? '',
})

export const toProductInput = (values: ProductFormValues, existing?: CoffeeProduct): ProductInput => ({
  name: values.name,
  description: values.description,
  longDescription: values.longDescription || values.description,
  image: values.image,
  category: values.category,
  price: Number(values.price),
  discountPrice: values.discountPrice ? Number(values.discountPrice) : undefined,
  sizes: COFFEE_SIZES.filter((size) => values.sizes.includes(size)),
  sizePricing: { small: 0, medium: Number(values.mediumDelta), large: Number(values.largeDelta) },
  sizeLabels: existing?.sizeLabels,
  temperatures: values.temperatures,
  customization: { milk: values.milk, sugar: values.sugar, extraShot: values.extraShot, toppings: values.toppings },
  isAvailable: values.isAvailable,
  isFeatured: values.isFeatured,
  isBestSeller: values.isBestSeller,
  tags: values.tags
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean),
  origin: values.origin || undefined,
  roast: values.roast || undefined,
  caffeineMg: existing?.caffeineMg,
  calories: existing?.calories,
})
