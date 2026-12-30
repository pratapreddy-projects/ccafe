import type { PersistConfig, Storage } from 'redux-persist'
import type { AuthState } from '@/features/auth/authTypes'
import type { CartState } from '@/features/cart/cartSlice'

type WebStorageKind = 'localStorage' | 'sessionStorage'

/** Promise-based adapter over Web Storage that degrades gracefully (private mode, SSR, quota errors). */
export const createWebStorage = (kind: WebStorageKind): Storage => {
  const resolve = (): globalThis.Storage | null => {
    try {
      return typeof window === 'undefined' ? null : window[kind]
    } catch {
      return null
    }
  }
  return {
    getItem: (key: string) => Promise.resolve(resolve()?.getItem(key) ?? null),
    setItem: (key: string, value: string) => {
      try {
        resolve()?.setItem(key, value)
      } catch (error) {
        console.warn(`Could not persist "${key}"`, error)
      }
      return Promise.resolve()
    },
    removeItem: (key: string) => {
      resolve()?.removeItem(key)
      return Promise.resolve()
    },
  }
}

const localStore = createWebStorage('localStorage')
const sessionStore = createWebStorage('sessionStorage')

const PERSIST_VERSION = 1

/** Root: only non-sensitive UX preferences. */
export const rootPersistConfig = {
  key: 'velvetbean',
  version: PERSIST_VERSION,
  storage: localStore,
  whitelist: ['wishlist', 'checkout'],
}

/** Cart contents + coupon survive reloads; transient request status does not. */
export const cartPersistConfig: PersistConfig<CartState> = {
  key: 'velvetbean.cart',
  version: PERSIST_VERSION,
  storage: localStore,
  whitelist: ['items', 'coupon'],
}

/**
 * The session lives in sessionStorage so it is dropped when the tab closes.
 * Production should prefer httpOnly, SameSite cookies issued by the NestJS API.
 */
export const authPersistConfig: PersistConfig<AuthState> = {
  key: 'velvetbean.session',
  version: PERSIST_VERSION,
  storage: sessionStore,
  whitelist: ['user', 'token', 'expiresAt'],
}
