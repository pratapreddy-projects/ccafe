import { motion } from 'framer-motion'
import { CircleCheck, CircleX, FlaskConical, Lock, ShieldCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { Spinner } from '@/components/common/Spinner'
import { PAYMENT_METHOD_INFO } from '@/constants/payment'
import {
  closePayment,
  confirmTestPayment,
  payWithRazorpay,
  retryPayment,
  selectIsPaymentOpen,
  selectPayment,
} from '@/features/payment/paymentSlice'
import { formatCurrency, shortOrderId } from '@/utils/format'
import { PaymentMethodIcon } from './PaymentMethodIcon'

function TestModeBanner() {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
      <FlaskConical className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        <strong>Test mode.</strong> This is a simulated gateway — no real money will be charged and no card or UPI details are
        collected.
      </p>
    </div>
  )
}

export function PaymentModal() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const isOpen = useAppSelector(selectIsPaymentOpen)
  const { flow, order, intent, result, error, mode } = useAppSelector(selectPayment)
  const busy = flow === 'creating-intent' || flow === 'verifying'
  const method = order ? PAYMENT_METHOD_INFO[order.paymentMethod] : null

  const close = () => {
    void dispatch(closePayment())
  }

  const viewOrder = () => {
    if (order) navigate(`/orders/${order.id}`)
    close()
  }

  return (
    <Modal isOpen={isOpen} onClose={close} title="Secure payment" size="sm" dismissible={!busy}>
      {order && method && (
        <div className="space-y-6">
          <div className="flex items-center justify-between rounded-2xl bg-espresso-900 p-5 text-cream-50">
            <div>
              <p className="text-xs tracking-widest text-cream-200/60 uppercase">Order {shortOrderId(order.id)}</p>
              <p className="mt-1 font-display text-3xl font-semibold">{intent ? formatCurrency(intent.amount / 100) : '—'}</p>
            </div>
            <div className="flex flex-col items-center gap-1 text-gold-300">
              <PaymentMethodIcon method={order.paymentMethod} className="h-8 w-8" />
              <span className="text-xs">{method.label}</span>
            </div>
          </div>

          {flow === 'creating-intent' && (
            <output className="flex flex-col items-center gap-3 py-6 text-espresso-500">
              <Spinner size="lg" className="text-gold-500" />
              <span>Preparing a secure payment session…</span>
            </output>
          )}

          {flow === 'awaiting-customer' && intent && mode === 'test' && (
            <div className="space-y-4">
              <TestModeBanner />
              <p className="text-sm text-espresso-600">
                Choose how the simulated {method.label} payment should resolve. The order is only marked paid after the (test) gateway
                confirms.
              </p>
              <div className="grid gap-3">
                <Button size="lg" onClick={() => void dispatch(confirmTestPayment('success'))} leftIcon={<CircleCheck className="h-5 w-5" />} data-autofocus>
                  Simulate successful payment
                </Button>
                <Button variant="outline" onClick={() => void dispatch(confirmTestPayment('failure'))} leftIcon={<CircleX className="h-5 w-5" />}>
                  Simulate failed payment
                </Button>
              </div>
            </div>
          )}

          {flow === 'awaiting-customer' && intent && mode === 'razorpay' && (
            <div className="space-y-4">
              <p className="text-sm text-espresso-600">
                You will be redirected to Razorpay&apos;s secure checkout to pay with {method.label}. We never see or store your card or
                UPI details.
              </p>
              <Button size="lg" className="w-full" onClick={() => void dispatch(payWithRazorpay())} leftIcon={<Lock className="h-5 w-5" />} data-autofocus>
                Pay {formatCurrency(intent.amount / 100)} securely
              </Button>
            </div>
          )}

          {flow === 'verifying' && (
            <output className="flex flex-col items-center gap-3 py-6 text-espresso-500">
              <Spinner size="lg" className="text-gold-500" />
              <span>Confirming payment with the gateway…</span>
              <span className="text-xs">Please don&apos;t close this window.</span>
            </output>
          )}

          {flow === 'succeeded' && result && (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="space-y-4 text-center">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                <CircleCheck className="h-10 w-10" aria-hidden="true" />
              </div>
              <output className="block">
                <span className="block font-display text-2xl font-semibold">{result.isTest ? 'Test payment successful' : 'Payment successful'}</span>
                <span className="mt-2 block text-sm text-espresso-500">{result.message}</span>
                {result.transactionId && <span className="mt-2 block font-mono text-xs text-espresso-400">Ref: {result.transactionId}</span>}
              </output>
              <Button size="lg" className="w-full" onClick={viewOrder} data-autofocus>
                Track my order
              </Button>
            </motion.div>
          )}

          {(flow === 'failed' || flow === 'cancelled') && (
            <div className="space-y-4 text-center">
              <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-red-100 text-red-600">
                <CircleX className="h-10 w-10" aria-hidden="true" />
              </div>
              <div role="alert">
                <h3 className="text-2xl font-semibold">{flow === 'cancelled' ? 'Payment cancelled' : 'Payment failed'}</h3>
                <p className="mt-2 text-sm text-espresso-500">{error ?? 'The payment could not be completed.'}</p>
                <p className="mt-1 text-xs text-espresso-400">Your order is saved — you can retry any time from the order page.</p>
              </div>
              <div className="grid gap-3">
                {intent && (
                  <Button size="lg" onClick={() => dispatch(retryPayment())} data-autofocus>
                    Try again
                  </Button>
                )}
                <Button variant="outline" onClick={viewOrder}>
                  View order
                </Button>
              </div>
            </div>
          )}

          <p className="flex items-center justify-center gap-2 text-xs text-espresso-400">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {mode === 'test' ? 'Simulated gateway · test mode' : 'Secured by Razorpay · PCI-DSS compliant'}
          </p>
        </div>
      )}
    </Modal>
  )
}
