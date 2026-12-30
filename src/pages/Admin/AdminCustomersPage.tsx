import { Search } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable } from '@/components/admin/DataTable'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { fetchCustomers, selectAdminCustomers, selectAdminCustomersStatus, setCustomerActive } from '@/features/admin/adminSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import type { CustomerSummary } from '@/types/user.types'
import { formatCurrency, formatDate } from '@/utils/format'
import { inputClasses } from '@/utils/styles'

export default function AdminCustomersPage() {
  useDocumentTitle('Admin · Customers')
  const dispatch = useAppDispatch()
  const toast = useToast()
  const customers = useAppSelector(selectAdminCustomers)
  const status = useAppSelector(selectAdminCustomersStatus)
  const [query, setQuery] = useState('')
  const [pendingId, setPendingId] = useState<string | null>(null)

  useEffect(() => {
    void dispatch(fetchCustomers())
  }, [dispatch])

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    const sorted = [...customers].sort((a, b) => b.totalSpent - a.totalSpent)
    if (!search) return sorted
    return sorted.filter((customer) =>
      [customer.name, customer.email, customer.mobile].some((field) => field.toLowerCase().includes(search)),
    )
  }, [customers, query])

  const toggleActive = async (customer: CustomerSummary) => {
    setPendingId(customer.id)
    const result = await dispatch(setCustomerActive({ customerId: customer.id, isActive: !customer.isActive }))
    setPendingId(null)
    if (setCustomerActive.fulfilled.match(result)) {
      toast.success(`${customer.name} ${result.payload.isActive ? 'reactivated' : 'deactivated'}`)
    } else toast.error('Update failed', result.payload)
  }

  return (
    <>
      <AdminPageHeader title="Customers" description={`${customers.length} registered customers`} />
      <div className="relative mb-6 w-full sm:w-80">
        <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-espresso-400" aria-hidden="true" />
        <label htmlFor="customer-search" className="sr-only">
          Search customers
        </label>
        <input
          id="customer-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search name, email or mobile"
          className={inputClasses(false, 'py-2.5 pl-10')}
        />
      </div>
      <DataTable<CustomerSummary>
        caption="Customers"
        rows={filtered}
        isLoading={status === 'loading'}
        getRowKey={(customer) => customer.id}
        emptyMessage="No customers found."
        columns={[
          {
            key: 'name',
            header: 'Customer',
            render: (customer) => (
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-beige-100 font-semibold text-espresso-700">
                  {customer.name.charAt(0)}
                </span>
                <div>
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-xs text-espresso-400">Joined {formatDate(customer.createdAt)}</p>
                </div>
              </div>
            ),
          },
          {
            key: 'contact',
            header: 'Contact',
            render: (customer) => (
              <div className="text-xs">
                <p>{customer.email || '—'}</p>
                <p className="text-espresso-400">{customer.mobile || '—'}</p>
              </div>
            ),
          },
          { key: 'orders', header: 'Orders', render: (customer) => customer.orderCount },
          { key: 'spent', header: 'Lifetime spend', render: (customer) => <span className="font-semibold">{formatCurrency(customer.totalSpent)}</span> },
          { key: 'last', header: 'Last order', render: (customer) => (customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—') },
          { key: 'addresses', header: 'Addresses', render: (customer) => customer.addresses.length },
          {
            key: 'status',
            header: 'Status',
            render: (customer) => <Badge tone={customer.isActive ? 'green' : 'red'}>{customer.isActive ? 'Active' : 'Disabled'}</Badge>,
          },
          {
            key: 'actions',
            header: '',
            render: (customer) => (
              <Button
                size="sm"
                variant={customer.isActive ? 'ghost' : 'outline'}
                className={customer.isActive ? 'text-red-700' : undefined}
                isLoading={pendingId === customer.id}
                onClick={() => void toggleActive(customer)}
              >
                {customer.isActive ? 'Deactivate' : 'Reactivate'}
              </Button>
            ),
          },
        ]}
      />
    </>
  )
}
