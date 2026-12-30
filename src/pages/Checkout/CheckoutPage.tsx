import { zodResolver } from '@hookform/resolvers/zod'
import { FlaskConical, Lock, ShoppingBag } from 'lucide-react'
import { useEffect, useMemo, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { CartSummary } from '@/components/cart/CartSummary'
import { CouponForm } from '@/components/cart/CouponForm'
import { DeliveryFields, DineInFields, TakeawayFields } from '@/components/checkout/OrderDetailsFields'
import { OrderTypeSelector } from '@/components/checkout/OrderTypeSelector'
import { PaymentMethodSelector } from '@/components/checkout/PaymentMethodSelector'
import { Button } from '@/components/common/Button'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { SmartImage } from '@/components/common/SmartImage'
import { isOnlinePaymentMethod } from '@/constants/payment'
import { photo } from '@/data/images'
import { selectCurrentUser } from '@/features/auth/authSlice'
import { clearCart, selectAppliedCoupon, selectCartItems, selectCartTotals } from '@/features/cart/cartSlice'
import { buildCreateOrderPayload, checkoutSchema, type CheckoutFormValues } from '@/features/checkout/checkoutSchema'
import { selectOrderType, selectPaymentMethod, setOrderType, setPaymentMethod } from '@/features/checkout/checkoutSlice'
import { placeOrder, selectPlaceOrderStatus } from '@/features/orders/orderSlice'
import { startPayment } from '@/features/payment/paymentSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { paymentService } from '@/services/paymentService'
import type { OrderType, PaymentMethod } from '@/types/order.types'
import { formatCurrency } from '@/utils/format'
import { describeCustomization, estimatePrepMinutes } from '@/utils/pricing'
import { buttonClasses } from '@/utils/styles'
import { generateTimeSlots } from '@/utils/time'

function Step({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${index}`} className="card-luxe p-6 md:p-8">
      <h2 id={`step-${index}`} className="mb-6 flex items-center gap-3 text-2xl font-semibold">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-espresso-900 font-sans text-sm text-gold-300">{index}</span>
        {title}
      </h2>
      {children}
    </section>
  )
}

export default function CheckoutPage() {
  useDocumentTitle('Checkout')
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const toast = useToast()
  const user = useAppSelector(selectCurrentUser)
  const items = useAppSelector(selectCartItems)
  const totals = useAppSelector(selectCartTotals)
  const coupon = useAppSelector(selectAppliedCoupon)
  const orderType = useAppSelector(selectOrderType)
  const paymentMethod = useAppSelector(selectPaymentMethod)
  const placeStatus = useAppSelector(selectPlaceOrderStatus)
  const timeSlots = useMemo(() => generateTimeSlots(), [])
  const defaultAddress = user?.addresses.find((address) => address.isDefault)

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    mode: 'onTouched',
    defaultValues: {
      orderType,
      paymentMethod,
      customerName: user?.name ?? '',
      mobile: user?.mobile ?? '',
      email: user?.email ?? '',
      tableNumber: '',
      servingTime: 'asap',
      pickupTime: 'asap',
      specialInstructions: '',
      line1: defaultAddress?.line1 ?? '',
      line2: defaultAddress?.line2 ?? '',
      landmark: defaultAddress?.landmark ?? '',
      city: defaultAddress?.city ?? 'Bengaluru',
      pincode: defaultAddress?.pincode ?? '',
      deliveryInstructions: '',
      preferredTime: 'asap',
    },
  })
  const {
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = form

  // Redux is the source of truth for order type & payment so cart totals stay in sync everywhere.
  useEffect(() => {
    setValue('orderType', orderType, { shouldValidate: form.formState.isSubmitted })
    setValue('paymentMethod', paymentMethod, { shouldValidate: form.formState.isSubmitted })
  }, [orderType, paymentMethod, setValue, form.formState.isSubmitted])

  const handleOrderType = (type: OrderType) => {
    form.clearErrors()
    dispatch(setOrderType(type))
  }
  const handlePaymentMethod = (method: PaymentMethod) => dispatch(setPaymentMethod(method))

  const onSubmit = async (values: CheckoutFormValues) => {
    const validCoupon = totals.couponIneligible ? null : coupon
    const payload = buildCreateOrderPayload(values, items, validCoupon, totals.subtotal - totals.couponDiscount)
    const result = await dispatch(placeOrder(payload))
    if (placeOrder.rejected.match(result)) {
      toast.error('Could not place your order', result.payload ?? 'Please try again.')
      return
    }
    const order = result.payload
    dispatch(clearCart())
    navigate(`/orders/${order.id}`, { replace: true })
    if (isOnlinePaymentMethod(order.paymentMethod)) {
      void dispatch(startPayment(order))
    } else {
      toast.success('Order placed!', order.paymentMethod === 'cod' ? 'Please keep cash or UPI ready at delivery.' : 'Pay at the counter when you collect.')
    }
  }

  if (items.length === 0) {
    return (
      <>
        <PageHeader eyebrow="Checkout" title="Almost there" image={photo('interiorBar', 1600)} />
        <div className="container-luxe py-16">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add a few coffees to your cart before checking out."
            action={
              <Link to="/menu" className={buttonClasses('dark', 'lg')}>
                Browse the menu
              </Link>
            }
          />
        </div>
      </>
    )
  }

  const isPlacing = isSubmitting || placeStatus === 'loading'
  const online = isOnlinePaymentMethod(paymentMethod)

  return (
    <>
      <PageHeader eyebrow="Checkout" title="Almost there" description="Choose how you'd like to enjoy your order." image={photo('interiorBar', 1600)} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="container-luxe grid gap-10 py-12 md:py-16 lg:grid-cols-[1fr_420px]">
        <div className="space-y-8">
          <Step index={1} title="Order type">
            <OrderTypeSelector value={orderType} onChange={handleOrderType} />
          </Step>

          <Step index={2} title={orderType === 'dine-in' ? 'Table details' : orderType === 'takeaway' ? 'Pickup details' : 'Delivery details'}>
            {orderType === 'dine-in' && <DineInFields form={form} timeSlots={timeSlots} />}
            {orderType === 'takeaway' && <TakeawayFields form={form} timeSlots={timeSlots} prepMinutes={estimatePrepMinutes(items)} />}
            {orderType === 'delivery' && (
              <DeliveryFields form={form} timeSlots={timeSlots} deliveryCharge={totals.deliveryCharge} addresses={user?.addresses ?? []} />
            )}
          </Step>

          <Step index={3} title="Payment method">
            {paymentService.isTestMode && (
              <p className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
                <FlaskConical className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                Payments are in <strong className="mx-1">test mode</strong> — you can simulate success or failure. No real money is charged.
              </p>
            )}
            <PaymentMethodSelector orderType={orderType} value={paymentMethod} onChange={handlePaymentMethod} error={errors.paymentMethod?.message} />
          </Step>
        </div>

        <aside aria-labelledby="checkout-summary" className="lg:sticky lg:top-28 lg:self-start">
          <div className="card-luxe space-y-6 p-6">
            <h2 id="checkout-summary" className="text-2xl font-semibold">
              Your order
            </h2>
            <ul className="max-h-72 space-y-4 overflow-y-auto pr-1">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3">
                  <SmartImage src={item.image} alt="" wrapperClassName="h-14 w-14 shrink-0 rounded-xl" sizes="64px" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {item.quantity} × {item.name}
                    </p>
                    <p className="truncate text-xs text-espresso-400">{describeCustomization(item).join(' · ')}</p>
                  </div>
                  <p className="text-sm font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</p>
                </li>
              ))}
            </ul>
            <CouponForm />
            <CartSummary totals={totals} orderType={orderType} couponCode={coupon?.code} />
            <Button type="submit" size="lg" className="w-full" isLoading={isPlacing} leftIcon={<Lock className="h-5 w-5" />}>
              {online ? `Place order & pay ${formatCurrency(totals.total)}` : `Place order · ${formatCurrency(totals.total)}`}
            </Button>
            {Object.keys(errors).length > 0 && (
              <p role="alert" className="text-center text-xs font-medium text-red-600">
                Please fix the highlighted fields above.
              </p>
            )}
            <p className="text-center text-xs text-espresso-400">
              By placing this order you agree to our terms. Prices are re-verified on our server before payment.
            </p>
          </div>
        </aside>
      </form>
    </>
  )
}
