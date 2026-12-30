import type { PaymentMode } from '@/types/payment.types'

const parseBoolean = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === '') return fallback
  return value.toLowerCase() === 'true'
}

const parsePaymentMode = (value: string | undefined): PaymentMode => (value === 'razorpay' ? 'razorpay' : 'test')

const parseNumber = (value: string | undefined, fallback: number): number => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1',
  apiTimeoutMs: parseNumber(import.meta.env.VITE_API_TIMEOUT_MS, 15000),
  isMockApi: parseBoolean(import.meta.env.VITE_USE_MOCK_API, true),
  paymentMode: parsePaymentMode(import.meta.env.VITE_PAYMENT_MODE),
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID ?? '',
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '',
  isDev: import.meta.env.DEV,
} as const
