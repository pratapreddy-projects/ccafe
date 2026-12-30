import { DEMO_CATEGORIES } from '@/data/categories'
import { DEMO_COUPONS } from '@/data/coupons'
import { DEMO_PRODUCTS } from '@/data/products'
import { DEMO_USERS, type DemoUserRecord } from '@/data/users'
import type { CartItem, Coupon } from '@/types/cart.types'
import type { CoffeeOrder, OrderDetails, OrderStatus, OrderStatusEvent, OrderType, PaymentMethod } from '@/types/order.types'
import type { Category, CoffeeProduct } from '@/types/product.types'
import { ESTIMATED_MINUTES, ORDER_PROGRESS } from '@/constants/orders'
import { calculateCartTotals, createCartItem, getDefaultCustomization } from '@/utils/pricing'
import { daysAgo } from '@/utils/time'

export interface MockDatabase {
  version: number
  products: CoffeeProduct[]
  categories: Category[]
  users: DemoUserRecord[]
  orders: CoffeeOrder[]
  coupons: Coupon[]
  newsletter: string[]
}

const STORAGE_KEY = 'velvetbean.demo-db'
const DB_VERSION = 3

/** Small deterministic PRNG so seeded analytics look the same on every fresh install. */
const createRandom = (seed: number) => {
  let state = seed
  return (): number => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

const pick = <T>(items: readonly T[], random: () => number): T => {
  const item = items[Math.floor(random() * items.length)]
  if (item === undefined) throw new Error('Cannot pick from an empty list')
  return item
}

const buildDetails = (type: OrderType, user: DemoUserRecord, random: () => number): OrderDetails => {
  if (type === 'dine-in') {
    return { type, customerName: user.name, tableNumber: 1 + Math.floor(random() * 20), servingTime: 'asap', specialInstructions: '' }
  }
  if (type === 'takeaway') {
    return { type, customerName: user.name, mobile: user.mobile, email: user.email, pickupTime: 'asap', estimatedPrepMinutes: 15, specialInstructions: '' }
  }
  return {
    type,
    customerName: user.name,
    mobile: user.mobile,
    address: { line1: '21, MG Road', line2: 'Ashok Nagar', landmark: '', city: 'Bengaluru', pincode: '560001' },
    deliveryInstructions: '',
    preferredTime: 'asap',
    deliveryCharge: 0,
  }
}

const seedOrders = (products: CoffeeProduct[], users: DemoUserRecord[]): CoffeeOrder[] => {
  const random = createRandom(42)
  const customers = users.filter((user) => user.role === 'customer')
  const available = products.filter((product) => product.isAvailable)
  const orderTypes: OrderType[] = ['dine-in', 'takeaway', 'delivery', 'delivery', 'takeaway']
  const onlineMethods: PaymentMethod[] = ['upi', 'google-pay', 'phonepe', 'credit-card', 'debit-card', 'paytm', 'wallet']
  const orders: CoffeeOrder[] = []

  for (let index = 0; index < 64; index += 1) {
    const day = Math.floor((index / 64) * 30)
    const createdAt = daysAgo(30 - day, 8 + Math.floor(random() * 13), Math.floor(random() * 60))
    const user = index < 3 ? customers[0] : pick(customers, random)
    if (!user) continue
    const orderType = pick(orderTypes, random)
    const lineCount = 1 + Math.floor(random() * 3)
    const items: CartItem[] = []
    for (let line = 0; line < lineCount; line += 1) {
      const product = pick(available, random)
      if (items.some((item) => item.productId === product.id)) continue
      items.push(createCartItem(product, getDefaultCustomization(product), 1 + Math.floor(random() * 2)))
    }
    const pricing = calculateCartTotals(items, null, orderType)
    const isCash = random() < 0.2
    const paymentMethod: PaymentMethod = isCash ? (orderType === 'delivery' ? 'cod' : 'pay-at-store') : pick(onlineMethods, random)
    const ageDays = 30 - day
    const progressIndex = ageDays > 1 ? ORDER_PROGRESS.length - 1 : Math.min(ORDER_PROGRESS.length - 1, 1 + Math.floor(random() * 3))
    const cancelled = ageDays > 2 && random() < 0.05
    const status: OrderStatus = cancelled ? 'cancelled' : (ORDER_PROGRESS[progressIndex] ?? 'completed')
    const timeline: OrderStatusEvent[] = ORDER_PROGRESS.slice(0, cancelled ? 1 : progressIndex + 1).map((step, stepIndex) => ({
      status: step,
      at: new Date(createdAt.getTime() + stepIndex * 6 * 60_000).toISOString(),
    }))
    if (cancelled) timeline.push({ status: 'cancelled', at: new Date(createdAt.getTime() + 4 * 60_000).toISOString(), note: 'Cancelled by customer' })
    const isCompleted = status === 'completed'
    orders.push({
      id: `ord_demo${(1000 + index).toString(36)}${Math.floor(random() * 1e6).toString(36)}`,
      customerId: user.id,
      customerName: user.name,
      items,
      orderType,
      details: buildDetails(orderType, user, random),
      paymentMethod,
      paymentStatus: isCash ? (isCompleted ? 'paid' : 'pay-on-fulfilment') : 'test-paid',
      paymentReference: isCash ? null : `test_pay_${Math.floor(random() * 1e10).toString(36)}`,
      isTestPayment: !isCash,
      status,
      timeline,
      pricing,
      couponCode: null,
      estimatedMinutes: ESTIMATED_MINUTES[orderType],
      createdAt: createdAt.toISOString(),
      updatedAt: (timeline[timeline.length - 1]?.at ?? createdAt.toISOString()),
    })
  }
  return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

const createSeed = (): MockDatabase => {
  const products = structuredClone(DEMO_PRODUCTS)
  const users = structuredClone(DEMO_USERS)
  return {
    version: DB_VERSION,
    products,
    categories: structuredClone(DEMO_CATEGORIES),
    users,
    orders: seedOrders(products, users),
    coupons: structuredClone(DEMO_COUPONS),
    newsletter: [],
  }
}

const isMockDatabase = (value: unknown): value is MockDatabase =>
  typeof value === 'object' &&
  value !== null &&
  'version' in value &&
  value.version === DB_VERSION &&
  'products' in value &&
  Array.isArray(value.products)

let cache: MockDatabase | null = null

const load = (): MockDatabase => {
  if (cache) return cache
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (isMockDatabase(parsed)) {
        cache = parsed
        return parsed
      }
    }
  } catch (error) {
    console.warn('Demo database could not be read; reseeding.', error)
  }
  cache = createSeed()
  persist(cache)
  return cache
}

const persist = (db: MockDatabase): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  } catch (error) {
    console.warn('Demo database could not be saved.', error)
  }
}

/** Returns a deep copy so callers can never mutate the stored state by accident. */
export const readDb = <T>(selector: (db: MockDatabase) => T): T => structuredClone(selector(load()))

export const writeDb = <T>(mutator: (db: MockDatabase) => T): T => {
  const db = load()
  const result = mutator(db)
  persist(db)
  return structuredClone(result)
}

export const resetDemoDb = (): void => {
  cache = createSeed()
  persist(cache)
}

export const mockDelay = (ms = 350): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms + Math.floor(Math.random() * 150))
  })
