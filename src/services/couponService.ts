import { env } from '@/config/env'
import type { AppliedCoupon, Coupon, CouponInput } from '@/types/cart.types'
import type { ApiResponse } from '@/types/common.types'
import { formatCurrency } from '@/utils/format'
import { AppError } from '@/utils/errors'
import { generateId } from '@/utils/id'
import { api, unwrap } from './api'
import { mockDelay, readDb, writeDb } from './mock/mockDb'
import { requireAdmin } from './mock/mockSession'

const toApplied = ({ code, description, type, value, minOrderValue, maxDiscount }: Coupon): AppliedCoupon => ({
  code,
  description,
  type,
  value,
  minOrderValue,
  maxDiscount,
})

/** Shared validation so the demo API mirrors what the backend enforces. */
export const assertCouponUsable = (coupon: Coupon | undefined, subtotal: number): Coupon => {
  if (!coupon || !coupon.isActive) throw new AppError('This coupon code is invalid.', 404)
  if (new Date(coupon.expiresAt).getTime() < Date.now()) throw new AppError('This coupon has expired.', 410)
  if (coupon.usageLimit !== undefined && coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('This coupon has reached its usage limit.', 410)
  }
  if (subtotal < coupon.minOrderValue) {
    throw new AppError(`Add items worth ${formatCurrency(coupon.minOrderValue - subtotal)} more to use ${coupon.code}.`, 422)
  }
  return coupon
}

const normalise = (code: string): string => code.trim().toUpperCase()

const mockCoupons = {
  async validate(code: string, subtotal: number): Promise<AppliedCoupon> {
    await mockDelay(400)
    const coupon = readDb((db) => db.coupons.find((candidate) => candidate.code === normalise(code)))
    return toApplied(assertCouponUsable(coupon, subtotal))
  },
  async listPublic(): Promise<Coupon[]> {
    await mockDelay(200)
    return readDb((db) => db.coupons.filter((coupon) => coupon.isActive && new Date(coupon.expiresAt).getTime() > Date.now()))
  },
  async list(): Promise<Coupon[]> {
    await mockDelay(300)
    requireAdmin()
    return readDb((db) => db.coupons)
  },
  async create(input: CouponInput): Promise<Coupon> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const code = normalise(input.code)
      if (db.coupons.some((coupon) => coupon.code === code)) throw new AppError('A coupon with this code already exists.', 409)
      const coupon: Coupon = { ...input, code, id: generateId('cpn'), usedCount: 0 }
      db.coupons.unshift(coupon)
      return coupon
    })
  },
  async update(id: string, input: CouponInput): Promise<Coupon> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const code = normalise(input.code)
      if (db.coupons.some((coupon) => coupon.code === code && coupon.id !== id)) {
        throw new AppError('A coupon with this code already exists.', 409)
      }
      const index = db.coupons.findIndex((coupon) => coupon.id === id)
      const existing = db.coupons[index]
      if (!existing) throw new AppError('Coupon not found.', 404)
      const updated: Coupon = { ...existing, ...input, code }
      db.coupons[index] = updated
      return updated
    })
  },
  async remove(id: string): Promise<string> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      db.coupons = db.coupons.filter((coupon) => coupon.id !== id)
      return id
    })
  },
}

export const couponService = {
  validateCoupon(code: string, subtotal: number): Promise<AppliedCoupon> {
    if (env.isMockApi) return mockCoupons.validate(code, subtotal)
    return api.post<ApiResponse<AppliedCoupon>>('/coupons/validate', { code: normalise(code), subtotal }).then(unwrap)
  },
  getActiveOffers(): Promise<Coupon[]> {
    if (env.isMockApi) return mockCoupons.listPublic()
    return api.get<ApiResponse<Coupon[]>>('/coupons/offers').then(unwrap)
  },
  getCoupons(): Promise<Coupon[]> {
    if (env.isMockApi) return mockCoupons.list()
    return api.get<ApiResponse<Coupon[]>>('/admin/coupons').then(unwrap)
  },
  createCoupon(input: CouponInput): Promise<Coupon> {
    if (env.isMockApi) return mockCoupons.create(input)
    return api.post<ApiResponse<Coupon>>('/admin/coupons', input).then(unwrap)
  },
  updateCoupon(id: string, input: CouponInput): Promise<Coupon> {
    if (env.isMockApi) return mockCoupons.update(id, input)
    return api.put<ApiResponse<Coupon>>(`/admin/coupons/${encodeURIComponent(id)}`, input).then(unwrap)
  },
  async deleteCoupon(id: string): Promise<string> {
    if (env.isMockApi) return mockCoupons.remove(id)
    await api.delete(`/admin/coupons/${encodeURIComponent(id)}`)
    return id
  },
}
