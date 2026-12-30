import { env } from '@/config/env'
import type { CartItem } from '@/types/cart.types'
import type { ApiResponse } from '@/types/common.types'
import { api, unwrap } from './api'
import { mockDelay } from './mock/mockDb'
import { requireUser } from './mock/mockSession'

/**
 * Server-side cart for signed-in customers. The demo API keeps the cart purely
 * client-side (Redux Persist), so these calls simply echo the local cart.
 */
export const cartService = {
  async syncCart(items: CartItem[]): Promise<CartItem[]> {
    if (env.isMockApi) {
      await mockDelay(150)
      requireUser()
      return items
    }
    return api.put<ApiResponse<CartItem[]>>('/cart', { items }).then(unwrap)
  },
  async clearCart(): Promise<void> {
    if (env.isMockApi) return
    await api.delete('/cart')
  },
}
