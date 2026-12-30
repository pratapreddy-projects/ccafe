import { z } from 'zod'
import type { CouponInput } from '@/types/cart.types'
import type { Category, CategoryUpdate } from '@/types/product.types'
import type { Coupon } from '@/types/cart.types'

export const categoryFormSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(40),
  description: z.string().trim().min(10, 'Add a short description').max(160),
  image: z.url('Enter a valid image URL'),
  isActive: z.boolean(),
})
export type CategoryFormValues = z.infer<typeof categoryFormSchema>

export const toCategoryFormValues = (category: Category): CategoryFormValues => ({
  name: category.name,
  description: category.description,
  image: category.image,
  isActive: category.isActive,
})

export const toCategoryUpdate = (values: CategoryFormValues): CategoryUpdate => values

const amount = z.string().trim().regex(/^\d+(\.\d{1,2})?$/, 'Enter a valid amount')
const optionalAmount = z.string().trim().regex(/^(\d+(\.\d{1,2})?)?$/, 'Enter a valid amount')

export const couponFormSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{4,16}$/, '4–16 letters or digits, no spaces'),
    description: z.string().trim().min(5, 'Describe the offer').max(120),
    type: z.enum(['percentage', 'flat']),
    value: amount,
    minOrderValue: amount,
    maxDiscount: optionalAmount,
    usageLimit: z.string().trim().regex(/^(\d+)?$/, 'Whole numbers only'),
    expiresAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick an expiry date'),
    isActive: z.boolean(),
  })
  .superRefine((values, ctx) => {
    const value = Number(values.value)
    if (value <= 0) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Value must be greater than zero' })
    if (values.type === 'percentage' && value > 90) ctx.addIssue({ code: 'custom', path: ['value'], message: 'Percentage cannot exceed 90%' })
  })
export type CouponFormValues = z.input<typeof couponFormSchema>

const toDateInput = (iso: string): string => iso.slice(0, 10)

export const toCouponFormValues = (coupon?: Coupon): CouponFormValues => ({
  code: coupon?.code ?? '',
  description: coupon?.description ?? '',
  type: coupon?.type ?? 'percentage',
  value: coupon ? String(coupon.value) : '',
  minOrderValue: coupon ? String(coupon.minOrderValue) : '0',
  maxDiscount: coupon?.maxDiscount !== undefined ? String(coupon.maxDiscount) : '',
  usageLimit: coupon?.usageLimit !== undefined ? String(coupon.usageLimit) : '',
  expiresAt: toDateInput(coupon?.expiresAt ?? new Date(Date.now() + 30 * 86_400_000).toISOString()),
  isActive: coupon?.isActive ?? true,
})

export const toCouponInput = (values: CouponFormValues): CouponInput => ({
  code: values.code.trim().toUpperCase(),
  description: values.description.trim(),
  type: values.type,
  value: Number(values.value),
  minOrderValue: Number(values.minOrderValue),
  maxDiscount: values.maxDiscount ? Number(values.maxDiscount) : undefined,
  usageLimit: values.usageLimit ? Number(values.usageLimit) : undefined,
  expiresAt: new Date(`${values.expiresAt}T23:59:59`).toISOString(),
  isActive: values.isActive,
})
