import { z } from 'zod'
import { MOBILE_REGEX, PINCODE_REGEX } from '@/features/checkout/checkoutSchema'

const password = z
  .string()
  .min(8, 'Use at least 8 characters')
  .max(64, 'Use 64 characters or fewer')
  .regex(/[A-Z]/, 'Include an uppercase letter')
  .regex(/[a-z]/, 'Include a lowercase letter')
  .regex(/\d/, 'Include a number')

export const loginSchema = z.object({
  email: z.email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(60),
    email: z.email('Enter a valid email address'),
    mobile: z.string().regex(MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
    password,
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((value) => value, 'Please accept the terms to continue'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
export type RegisterFormValues = z.infer<typeof registerSchema>

export const otpRequestSchema = z.object({
  mobile: z.string().regex(MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  name: z.string().trim().max(60),
})
export type OtpRequestFormValues = z.infer<typeof otpRequestSchema>

export const otpVerifySchema = z.object({
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
})
export type OtpVerifyFormValues = z.infer<typeof otpVerifySchema>

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(60),
  email: z.union([z.literal(''), z.email('Enter a valid email address')]),
  mobile: z.union([z.literal(''), z.string().regex(MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number')]),
})
export type ProfileFormValues = z.infer<typeof profileSchema>

export const addressSchema = z.object({
  label: z.enum(['Home', 'Work', 'Other']),
  fullName: z.string().trim().min(2, 'Enter the recipient name').max(60),
  mobile: z.string().regex(MOBILE_REGEX, 'Enter a valid 10-digit Indian mobile number'),
  line1: z.string().trim().min(5, 'Enter flat / house number and street').max(120),
  line2: z.string().trim().max(120),
  landmark: z.string().trim().max(80),
  city: z.string().trim().min(2, 'Enter the city').max(60),
  pincode: z.string().regex(PINCODE_REGEX, 'Enter a valid 6-digit pincode'),
  isDefault: z.boolean(),
})
export type AddressFormValues = z.infer<typeof addressSchema>
