import { Banknote, Building2, CreditCard, QrCode, Smartphone, Store, Wallet } from 'lucide-react'
import type { PaymentMethod } from '@/types/order.types'

const ICONS = {
  upi: QrCode,
  'google-pay': Smartphone,
  phonepe: Smartphone,
  paytm: Wallet,
  'debit-card': CreditCard,
  'credit-card': CreditCard,
  'net-banking': Building2,
  wallet: Wallet,
  cod: Banknote,
  'pay-at-store': Store,
} as const satisfies Record<PaymentMethod, unknown>

export function PaymentMethodIcon({ method, className }: { method: PaymentMethod; className?: string }) {
  const Icon = ICONS[method]
  return <Icon className={className} aria-hidden="true" />
}
