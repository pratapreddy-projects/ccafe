import { RefreshCw } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Button } from '@/components/common/Button'
import { PageHeader } from '@/components/common/PageHeader'
import { OrderHistory } from '@/components/orders/OrderHistory'
import { photo } from '@/data/images'
import { fetchMyOrders, selectActiveOrders, selectOrdersStatus } from '@/features/orders/orderSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export default function OrdersPage() {
  useDocumentTitle('My orders')
  const dispatch = useAppDispatch()
  const active = useAppSelector(selectActiveOrders)
  const status = useAppSelector(selectOrdersStatus)

  return (
    <>
      <PageHeader
        eyebrow="Order tracking"
        title="Your orders"
        description={
          active.length > 0
            ? `${active.length} order${active.length === 1 ? ' is' : 's are'} in progress right now.`
            : 'Track live orders and revisit past favourites.'
        }
        image={photo('barista', 1600)}
      >
        <Button
          variant="outline-light"
          className="mt-6"
          onClick={() => void dispatch(fetchMyOrders())}
          isLoading={status === 'loading'}
          leftIcon={<RefreshCw className="h-4 w-4" />}
        >
          Refresh
        </Button>
      </PageHeader>
      <div className="container-luxe py-12 md:py-16">
        <OrderHistory />
      </div>
    </>
  )
}
