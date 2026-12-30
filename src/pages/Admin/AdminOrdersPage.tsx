import { Eye, RefreshCw, Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable } from '@/components/admin/DataTable'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { OrderTimeline } from '@/components/orders/OrderTimeline'
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/orders/StatusBadges'
import { getOrderStatusLabel, getProgressIndex, ORDER_PROGRESS, ORDER_TYPE_INFO } from '@/constants/orders'
import { PAYMENT_METHOD_INFO } from '@/constants/payment'
import { fetchAdminOrders, selectAdminOrders, selectAdminOrdersStatus, updateOrderStatus } from '@/features/admin/adminSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import { ORDER_STATUSES, type CoffeeOrder, type OrderStatus } from '@/types/order.types'
import { cn } from '@/utils/cn'
import { formatCurrency, formatDateTime, shortOrderId } from '@/utils/format'
import { describeCustomization } from '@/utils/pricing'
import { inputClasses } from '@/utils/styles'

type StatusFilter = OrderStatus | 'all' | 'active'

const nextStatuses = (order: CoffeeOrder): OrderStatus[] => {
  if (order.status === 'completed' || order.status === 'cancelled') return []
  const index = getProgressIndex(order.status)
  return [...ORDER_PROGRESS.slice(index + 1), 'cancelled']
}

function StatusUpdater({ order }: { order: CoffeeOrder }) {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const [pending, setPending] = useState(false)
  const options = nextStatuses(order)

  if (options.length === 0) return <span className="text-xs text-espresso-400">Closed</span>

  const handleChange = async (value: string) => {
    const status = ORDER_STATUSES.find((candidate) => candidate === value)
    if (!status) return
    setPending(true)
    const result = await dispatch(updateOrderStatus({ orderId: order.id, status, note: status === 'cancelled' ? 'Cancelled by store' : undefined }))
    setPending(false)
    if (updateOrderStatus.fulfilled.match(result)) {
      toast.success(`Order ${shortOrderId(order.id)} updated`, getOrderStatusLabel(status, order.orderType))
    } else toast.error('Update failed', result.payload)
  }

  return (
    <select
      aria-label={`Update status for order ${shortOrderId(order.id)}`}
      value=""
      disabled={pending}
      onChange={(event) => void handleChange(event.target.value)}
      className={inputClasses(false, 'w-44 py-2 text-xs')}
    >
      <option value="" disabled>
        {pending ? 'Updating…' : 'Move to…'}
      </option>
      {options.map((status) => (
        <option key={status} value={status}>
          {getOrderStatusLabel(status, order.orderType)}
        </option>
      ))}
    </select>
  )
}

export default function AdminOrdersPage() {
  useDocumentTitle('Admin · Orders')
  const dispatch = useAppDispatch()
  const orders = useAppSelector(selectAdminOrders)
  const status = useAppSelector(selectAdminOrdersStatus)
  const [filter, setFilter] = useState<StatusFilter>('active')
  const [query, setQuery] = useState('')
  const [viewingId, setViewingId] = useState<string | null>(null)
  const viewing = orders.find((order) => order.id === viewingId) ?? null

  useEffect(() => {
    void dispatch(fetchAdminOrders())
  }, [dispatch])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return orders.filter((order) => {
      if (filter === 'active' && (order.status === 'completed' || order.status === 'cancelled')) return false
      if (filter !== 'all' && filter !== 'active' && order.status !== filter) return false
      if (!search) return true
      return order.id.toLowerCase().includes(search) || order.customerName.toLowerCase().includes(search)
    })
  }, [orders, filter, query])

  const FILTERS: { value: StatusFilter; label: string }[] = [
    { value: 'active', label: 'In progress' },
    { value: 'all', label: 'All' },
    ...ORDER_STATUSES.map((value) => ({ value, label: getOrderStatusLabel(value, 'takeaway') })),
  ]

  return (
    <>
      <AdminPageHeader
        title="Orders"
        description={`${orders.length} orders in total`}
        actions={
          <Button variant="outline" onClick={() => void dispatch(fetchAdminOrders())} isLoading={status === 'loading'} leftIcon={<RefreshCw className="h-4 w-4" />}>
            Refresh
          </Button>
        }
      />
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">Filter by status</legend>
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-semibold transition',
                filter === option.value ? 'border-espresso-900 bg-espresso-900 text-cream-50' : 'border-beige-300 hover:border-espresso-500',
              )}
            >
              {option.label}
            </button>
          ))}
        </fieldset>
        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-espresso-400" aria-hidden="true" />
          <label htmlFor="order-search" className="sr-only">
            Search orders
          </label>
          <input
            id="order-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by ID or customer"
            className={inputClasses(false, 'py-2.5 pl-10')}
          />
        </div>
      </div>

      <DataTable<CoffeeOrder>
        caption="Orders"
        rows={filtered}
        isLoading={status === 'loading'}
        getRowKey={(order) => order.id}
        emptyMessage="No orders match these filters."
        columns={[
          {
            key: 'id',
            header: 'Order',
            render: (order) => (
              <div>
                <p className="font-semibold">{shortOrderId(order.id)}</p>
                <p className="text-xs text-espresso-400">{formatDateTime(order.createdAt)}</p>
              </div>
            ),
          },
          {
            key: 'customer',
            header: 'Customer',
            render: (order) => (
              <div>
                <p>{order.customerName}</p>
                <p className="text-xs text-espresso-400">{ORDER_TYPE_INFO[order.orderType].label}</p>
              </div>
            ),
          },
          { key: 'items', header: 'Items', render: (order) => order.items.reduce((sum, item) => sum + item.quantity, 0) },
          { key: 'total', header: 'Total', render: (order) => <span className="font-semibold">{formatCurrency(order.pricing.total)}</span> },
          { key: 'payment', header: 'Payment', render: (order) => <PaymentStatusBadge status={order.paymentStatus} /> },
          { key: 'status', header: 'Status', render: (order) => <OrderStatusBadge status={order.status} orderType={order.orderType} /> },
          { key: 'update', header: 'Update', render: (order) => <StatusUpdater order={order} /> },
          {
            key: 'view',
            header: '',
            render: (order) => (
              <button
                type="button"
                onClick={() => setViewingId(order.id)}
                aria-label={`View order ${shortOrderId(order.id)}`}
                className="grid h-9 w-9 place-items-center rounded-full text-espresso-600 transition hover:bg-beige-100"
              >
                <Eye className="h-4 w-4" />
              </button>
            ),
          },
        ]}
      />

      <Modal isOpen={viewing !== null} onClose={() => setViewingId(null)} title={viewing ? `Order ${shortOrderId(viewing.id)}` : 'Order'} size="lg">
        {viewing && (
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <OrderTimeline order={viewing} />
              <div className="mt-6">
                <StatusUpdater order={viewing} />
              </div>
            </div>
            <div className="space-y-5">
              <div>
                <p className="text-sm text-espresso-500">Customer</p>
                <p className="font-semibold">{viewing.customerName}</p>
                <p className="text-sm text-espresso-500">
                  {ORDER_TYPE_INFO[viewing.orderType].label} · {PAYMENT_METHOD_INFO[viewing.paymentMethod].label}
                </p>
              </div>
              <ul className="space-y-2 text-sm">
                {viewing.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3">
                    <span>
                      <strong>
                        {item.quantity} × {item.name}
                      </strong>
                      <span className="block text-xs text-espresso-400">{describeCustomization(item).join(' · ')}</span>
                    </span>
                    <span>{formatCurrency(item.unitPrice * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <CartSummary totals={viewing.pricing} orderType={viewing.orderType} couponCode={viewing.couponCode} />
            </div>
          </div>
        )}
      </Modal>
    </>
  )
}
