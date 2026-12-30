import { ToastViewport } from '@/components/common/ToastViewport'
import { PaymentModal } from '@/components/payment/PaymentModal'
import { CustomizeModal } from '@/components/products/CustomizeModal'
import { CartDrawer } from './CartDrawer'

export function GlobalOverlays() {
  return (
    <>
      <CartDrawer />
      <CustomizeModal />
      <PaymentModal />
      <ToastViewport />
    </>
  )
}
