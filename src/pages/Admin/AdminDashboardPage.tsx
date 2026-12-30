import { Coffee, IndianRupee, Package, Users } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable } from '@/components/admin/DataTable'
import { StatCard } from '@/components/admin/StatCard'
import { ErrorState } from '@/components/common/ErrorState'
import { OrderStatusBadge, PaymentStatusBadge } from '@/components/orders/StatusBadges'
import { ORDER_TYPE_INFO } from '@/constants/orders'
import {
  fetchAdminOrders,
  fetchCustomers,
  selectAdminError,
  selectAdminOrders,
  selectAdminOrdersStatus,
  selectDashboardStats,
  selectOrdersByType,
  selectPopularProducts,
  selectRevenueSeries,
} from '@/features/admin/adminSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { ORDER_TYPES, type CoffeeOrder } from '@/types/order.types'
import { cn } from '@/utils/cn'
import { formatCompactCurrency, formatCurrency, formatDateTime, shortOrderId } from '@/utils/format'

const PIE_COLORS = ['#3e291c', '#d4a437', '#c27f3d'] as const
const AXIS_TICK = { fill: '#8c6a52', fontSize: 12 } as const
const TOOLTIP_STYLE = { borderRadius: 16, border: '1px solid #e4d4bc', background: '#fffdf9' } as const

function ChartCard({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn('card-luxe p-6', className)} aria-label={title}>
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && <p className="text-sm text-espresso-500">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  )
}

export default function AdminDashboardPage() {
  useDocumentTitle('Admin · Overview')
  const dispatch = useAppDispatch()
  const stats = useAppSelector(selectDashboardStats)
  const revenueSeries = useAppSelector(selectRevenueSeries)
  const popular = useAppSelector(selectPopularProducts)
  const byType = useAppSelector(selectOrdersByType)
  const orders = useAppSelector(selectAdminOrders)
  const status = useAppSelector(selectAdminOrdersStatus)
  const error = useAppSelector(selectAdminError)

  useEffect(() => {
    void dispatch(fetchAdminOrders())
    void dispatch(fetchCustomers())
  }, [dispatch])

  const typeData = ORDER_TYPES.map((type) => ({ name: ORDER_TYPE_INFO[type].label, value: byType[type] }))
  const recent = orders.slice(0, 6)

  if (status === 'failed' && error) {
    return <ErrorState message={error} onRetry={() => void dispatch(fetchAdminOrders())} />
  }

  return (
    <>
      <AdminPageHeader title="Overview" description="How Velvet Bean is brewing today." />

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatCurrency(stats.totalRevenue)} hint={`Avg. order ${formatCurrency(stats.averageOrderValue)}`} icon={IndianRupee} />
        <StatCard label="Total orders" value={stats.totalOrders.toLocaleString('en-IN')} hint={`${stats.pendingOrders} in progress`} icon={Package} />
        <StatCard label="Customers" value={stats.totalCustomers.toLocaleString('en-IN')} hint="Registered accounts" icon={Users} />
        <StatCard label="Products" value={stats.totalProducts.toLocaleString('en-IN')} hint="On the menu" icon={Coffee} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <ChartCard title="Revenue analytics" description="Last 14 days (excludes cancelled & failed)" className="xl:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries} margin={{ left: 0, right: 8, top: 8 }}>
                <defs>
                  <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#d4a437" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#d4a437" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe5d6" vertical={false} />
                <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} tickFormatter={(value: number) => formatCompactCurrency(value)} width={56} />
                <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(value) => [formatCurrency(Number(value)), 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#b3862a" strokeWidth={2.5} fill="url(#revenueFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Orders by type" description="Share of fulfilled orders">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={typeData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={4}>
                  {typeData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-4 space-y-2">
            {typeData.map((entry, index) => (
              <li key={entry.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full" style={{ background: PIE_COLORS[index % PIE_COLORS.length] }} aria-hidden="true" />
                  {entry.name}
                </span>
                <span className="font-semibold">{entry.value}</span>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-3">
        <ChartCard title="Daily sales" description="Orders per day" className="xl:col-span-1">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#efe5d6" vertical={false} />
                <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={AXIS_TICK} axisLine={false} tickLine={false} width={28} />
                <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: '#f8efe1' }} />
                <Bar dataKey="orders" name="Orders" fill="#3e291c" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Popular coffees" description="By units sold" className="xl:col-span-2">
          {popular.length === 0 ? (
            <p className="text-sm text-espresso-500">No sales yet.</p>
          ) : (
            <ol className="space-y-4">
              {popular.map((product, index) => {
                const max = popular[0]?.quantity ?? 1
                return (
                  <li key={product.productId} className="flex items-center gap-4">
                    <span className="w-6 font-display text-lg font-semibold text-caramel-500">{index + 1}</span>
                    <img src={product.image} alt="" loading="lazy" className="h-11 w-11 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between gap-2 text-sm">
                        <span className="truncate font-semibold">{product.name}</span>
                        <span className="shrink-0 text-espresso-500">
                          {product.quantity} sold · {formatCurrency(product.revenue)}
                        </span>
                      </div>
                      <div className="mt-2 h-2 rounded-full bg-beige-100">
                        <div className="h-2 rounded-full bg-linear-to-r from-gold-400 to-caramel-500" style={{ width: `${(product.quantity / max) * 100}%` }} />
                      </div>
                    </div>
                  </li>
                )
              })}
            </ol>
          )}
        </ChartCard>
      </div>

      <section className="mt-8" aria-labelledby="recent-orders">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="recent-orders" className="text-2xl font-semibold">
            Recent orders
          </h2>
          <Link to="/admin/orders" className="text-sm font-semibold text-caramel-600 hover:underline">
            Manage orders →
          </Link>
        </div>
        <DataTable<CoffeeOrder>
          caption="Recent orders"
          rows={recent}
          isLoading={status === 'loading'}
          getRowKey={(order) => order.id}
          columns={[
            { key: 'id', header: 'Order', render: (order) => <span className="font-semibold">{shortOrderId(order.id)}</span> },
            { key: 'customer', header: 'Customer', render: (order) => order.customerName },
            { key: 'type', header: 'Type', render: (order) => ORDER_TYPE_INFO[order.orderType].label },
            { key: 'status', header: 'Status', render: (order) => <OrderStatusBadge status={order.status} orderType={order.orderType} /> },
            { key: 'payment', header: 'Payment', render: (order) => <PaymentStatusBadge status={order.paymentStatus} /> },
            { key: 'total', header: 'Total', render: (order) => <span className="font-semibold">{formatCurrency(order.pricing.total)}</span> },
            { key: 'date', header: 'Placed', render: (order) => <span className="text-espresso-500">{formatDateTime(order.createdAt)}</span> },
          ]}
        />
      </section>
    </>
  )
}
