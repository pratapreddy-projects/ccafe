import { CalendarClock, CreditCard, MapPin, Package, RefreshCw, RotateCcw, Store, UtensilsCrossed, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { PageLoader } from '@/components/common/Spinner'
import { SmartImage } from '@/components/common/SmartImage'
import { OrderTimeline } from '@/components/orders/OrderTimeline'
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/orders/StatusBadges'
import { ORDER_TYPE_INFO } from '@/constants/orders'
import { isOnlinePaymentMethod, PAYMENT_METHOD_INFO } from '@/constants/payment'
import { photo } from '@/data/images'
import { addToCart } from '@/features/cart/cartSlice'
import {
  cancelOrder,
  fetchOrderById,
  selectCancelStatus,
  selectCurrentOrder,
  selectCurrentOrderError,
  selectCurrentOrderStatus,
} from '@/features/orders/orderSlice'
import { selectIsPaymentOpen, startPayment } from '@/features/payment/paymentSlice'
import { selectAllProducts } from '@/features/products/productsSlice'
import { openCart } from '@/features/ui/uiSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import type { CoffeeOrder } from '@/types/order.types'
import { formatCurrency, formatDateTime, formatTime, formatTimeSlot, shortOrderId } from '@/utils/format'
import { createCartItem, describeCustomization } from '@/utils/pricing'
import { buttonClasses } from '@/utils/styles'
import { addMinutes } from '@/utils/time'

const POLL_INTERVAL_MS = 15000

function FulfilmentDetails({ order }: { order: CoffeeOrder }) {
  const { details } = order
  switch (details.type) {
    case 'dine-in':
      return (
        <dl className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <UtensilsCrossed className="h-4 w-4 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Table</dt>
            <dd>
              Table <strong>{details.tableNumber}</strong> · {details.customerName}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Serving time</dt>
            <dd>Serve: {formatTimeSlot(details.servingTime)}</dd>
          </div>
          {details.specialInstructions && <dd className="text-espresso-500 italic">“{details.specialInstructions}”</dd>}
        </dl>
      )
    case 'takeaway':
      return (
        <dl className="space-y-2 text-sm">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Pickup</dt>
            <dd>
              {details.customerName} · {details.mobile}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Pickup time</dt>
            <dd>
              Pickup: {formatTimeSlot(details.pickupTime)} · prep ~{details.estimatedPrepMinutes} min
            </dd>
          </div>
          {details.specialInstructions && <dd className="text-espresso-500 italic">“{details.specialInstructions}”</dd>}
        </dl>
      )
    case 'delivery':
      return (
        <dl className="space-y-2 text-sm">
          <div className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Address</dt>
            <dd>
              <strong>{details.customerName}</strong> · {details.mobile}
              <br />
              {[details.address.line1, details.address.line2, details.address.landmark, details.address.city].filter(Boolean).join(', ')} –{' '}
              {details.address.pincode}
            </dd>
          </div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-caramel-500" aria-hidden="true" />
            <dt className="sr-only">Delivery time</dt>
            <dd>Deliver: {formatTimeSlot(details.preferredTime)}</dd>
          </div>
          {details.deliveryInstructions && <dd className="text-espresso-500 italic">“{details.deliveryInstructions}”</dd>}
        </dl>
      )
  }
}

export default function OrderDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const dispatch = useAppDispatch()
  const toast = useToast()
  const order = useAppSelector(selectCurrentOrder)
  const status = useAppSelector(selectCurrentOrderStatus)
  const error = useAppSelector(selectCurrentOrderError)
  const cancelStatus = useAppSelector(selectCancelStatus)
  const products = useAppSelector(selectAllProducts)
  const isPaymentOpen = useAppSelector(selectIsPaymentOpen)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const current = order?.id === orderId ? order : null
  useDocumentTitle(current ? `Order ${shortOrderId(current.id)}` : 'Track order')

  const isLive = current !== null && current.status !== 'completed' && current.status !== 'cancelled'

  useEffect(() => {
    if (orderId) void dispatch(fetchOrderById({ orderId }))
  }, [dispatch, orderId])

  useEffect(() => {
    if (!orderId || !isLive) return undefined
    const timer = window.setInterval(() => void dispatch(fetchOrderById({ orderId, silent: true })), POLL_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [dispatch, orderId, isLive])

  if (!current) {
    if (status === 'failed') {
      return (
        <div className="container-luxe pt-32 pb-20">
          <EmptyState
            icon={Package}
            title="Order not found"
            description={error ?? 'We could not find this order on your account.'}
            action={
              <Link to="/orders" className={buttonClasses('dark')}>
                View my orders
              </Link>
            }
          />
        </div>
      )
    }
    return (
      <div className="pt-24">
        <PageLoader label="Fetching your order…" />
      </div>
    )
  }

  const paymentInfo = PAYMENT_METHOD_INFO[current.paymentMethod]
  const canPay =
    isOnlinePaymentMethod(current.paymentMethod) &&
    current.status !== 'cancelled' &&
    ['pending', 'processing', 'failed'].includes(current.paymentStatus)
  const canCancel = current.status === 'placed' || current.status === 'payment-confirmed'
  const eta = addMinutes(current.createdAt, current.estimatedMinutes)

  const reorder = () => {
    let added = 0
    current.items.forEach((item) => {
      const product = products.find((candidate) => candidate.id === item.productId)
      if (product?.isAvailable && product.sizes.includes(item.size)) {
        dispatch(addToCart(createCartItem(product, item, item.quantity)))
        added += 1
      }
    })
    if (added > 0) {
      toast.success('Added to cart', `${added} item${added === 1 ? '' : 's'} from this order`)
      dispatch(openCart())
    } else toast.error('These items are no longer available')
  }

  const handleCancel = async () => {
    const result = await dispatch(cancelOrder(current.id))
    setConfirmCancel(false)
    if (cancelOrder.fulfilled.match(result)) toast.info('Order cancelled', result.payload.timeline.at(-1)?.note)
    else toast.error('Could not cancel', result.payload)
  }

  return (
    <>
      <PageHeader eyebrow={`${ORDER_TYPE_INFO[current.orderType].label} order`} title={`Order ${shortOrderId(current.id)}`} image={photo('pourOver', 1600)}>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <OrderStatusBadge status={current.status} orderType={current.orderType} />
          <PaymentStatusBadge status={current.paymentStatus} />
          <span className="text-sm text-cream-200/70">Placed {formatDateTime(current.createdAt)}</span>
        </div>
      </PageHeader>

      <div className="container-luxe grid gap-8 py-12 md:py-16 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {canPay && !isPaymentOpen && (
            <div role="alert" className="flex flex-col gap-4 rounded-3xl border border-amber-300 bg-amber-50 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-amber-900">
                  {current.paymentStatus === 'failed' ? 'Your last payment attempt failed' : 'Payment pending'}
                </p>
                <p className="text-sm text-amber-800">Complete the payment so our baristas can start preparing your order.</p>
              </div>
              <Button onClick={() => void dispatch(startPayment(current))} leftIcon={<CreditCard className="h-4 w-4" />}>
                Pay {formatCurrency(current.pricing.total)}
              </Button>
            </div>
          )}

          <section aria-labelledby="timeline-title" className="card-luxe p-6 md:p-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 id="timeline-title" className="text-2xl font-semibold">
                  Order status
                </h2>
                {isLive && (
                  <p className="mt-1 text-sm text-espresso-500">
                    Estimated {current.orderType === 'delivery' ? 'delivery' : 'ready'} by <strong>{formatTime(eta)}</strong> (~
                    {current.estimatedMinutes} min)
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => void dispatch(fetchOrderById({ orderId: current.id, silent: true }))}
                leftIcon={<RefreshCw className="h-4 w-4" />}
              >
                Refresh
              </Button>
            </div>
            <OrderTimeline order={current} />
          </section>

          <section aria-labelledby="items-title" className="card-luxe p-6 md:p-8">
            <h2 id="items-title" className="mb-4 text-2xl font-semibold">
              Items
            </h2>
            <ul className="divide-y divide-beige-200">
              {current.items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  <SmartImage src={item.image} alt="" wrapperClassName="h-16 w-16 shrink-0 rounded-2xl" sizes="64px" />
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {item.quantity} × {item.name}
                    </p>
                    <p className="text-xs text-espresso-500">{describeCustomization(item).join(' · ')}</p>
                  </div>
                  <p className="font-semibold">{formatCurrency(item.unitPrice * item.quantity)}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start">
          <section aria-labelledby="fulfilment-title" className="card-luxe p-6">
            <h2 id="fulfilment-title" className="mb-4 text-xl font-semibold">
              {ORDER_TYPE_INFO[current.orderType].label}
            </h2>
            <FulfilmentDetails order={current} />
          </section>

          <section aria-labelledby="payment-title" className="card-luxe space-y-4 p-6">
            <h2 id="payment-title" className="text-xl font-semibold">
              Payment
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-espresso-500">Method</dt>
                <dd className="font-medium">{paymentInfo.label}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-espresso-500">Status</dt>
                <dd>
                  <PaymentStatusBadge status={current.paymentStatus} />
                </dd>
              </div>
              {current.paymentReference && (
                <div className="flex justify-between gap-4">
                  <dt className="text-espresso-500">Reference</dt>
                  <dd className="truncate font-mono text-xs">{current.paymentReference}</dd>
                </div>
              )}
            </dl>
            {current.isTestPayment && <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">Paid in test mode — no real money was charged.</p>}
            <CartSummary totals={current.pricing} orderType={current.orderType} couponCode={current.couponCode} />
          </section>

          <div className="grid gap-3">
            <Button variant="dark" onClick={reorder} leftIcon={<RotateCcw className="h-4 w-4" />}>
              Order again
            </Button>
            {canCancel && (
              <Button variant="ghost" onClick={() => setConfirmCancel(true)} leftIcon={<XCircle className="h-4 w-4" />} className="text-red-700">
                Cancel order
              </Button>
            )}
          </div>
        </aside>
      </div>

      <ConfirmDialog
        isOpen={confirmCancel}
        title="Cancel this order?"
        message={
          current.paymentStatus === 'paid' || current.paymentStatus === 'test-paid'
            ? 'Your payment will be refunded to the original payment method within 5–7 business days.'
            : 'Your order will be cancelled before our baristas start preparing it.'
        }
        confirmLabel="Cancel order"
        isLoading={cancelStatus === 'loading'}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => void handleCancel()}
      />
    </>
  )
}
