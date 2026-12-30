import { Package } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { Skeleton } from '@/components/common/Skeleton'
import { fetchMyOrders, selectMyOrders, selectOrdersError, selectOrdersStatus } from '@/features/orders/orderSlice'
import { buttonClasses } from '@/utils/styles'
import { OrderCard } from './OrderCard'

export function OrderHistory({ limit }: { limit?: number }) {
  const dispatch = useAppDispatch()
  const orders = useAppSelector(selectMyOrders)
  const status = useAppSelector(selectOrdersStatus)
  const error = useAppSelector(selectOrdersError)

  useEffect(() => {
    void dispatch(fetchMyOrders())
  }, [dispatch])

  if (status === 'failed' && error) return <ErrorState message={error} onRetry={() => void dispatch(fetchMyOrders())} />
  if (status !== 'succeeded' && orders.length === 0) {
    return (
      <div className="space-y-4" aria-busy="true">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-28 w-full" />
        ))}
      </div>
    )
  }
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={Package}
        title="No orders yet"
        description="Once you place an order, you can track it here in real time."
        action={
          <Link to="/menu" className={buttonClasses('dark', 'lg')}>
            Order your first coffee
          </Link>
        }
      />
    )
  }
  const visible = limit ? orders.slice(0, limit) : orders
  return (
    <ul className="space-y-4">
      {visible.map((order) => (
        <li key={order.id}>
          <OrderCard order={order} />
        </li>
      ))}
    </ul>
  )
}
