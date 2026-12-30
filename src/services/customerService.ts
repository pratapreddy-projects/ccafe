import { env } from '@/config/env'
import type { ApiResponse } from '@/types/common.types'
import type { AddressInput, Customer, CustomerSummary, ProfileUpdate } from '@/types/user.types'
import { AppError } from '@/utils/errors'
import { generateId } from '@/utils/id'
import { api, unwrap } from './api'
import { mockDelay, readDb, writeDb } from './mock/mockDb'
import { requireAdmin, requireUser, toCustomer } from './mock/mockSession'

const mutateCurrentUser = (mutate: (user: Customer) => void): Customer => {
  const current = requireUser()
  return writeDb((db) => {
    const user = db.users.find((candidate) => candidate.id === current.id)
    if (!user) throw new AppError('Account not found.', 404)
    mutate(user)
    return toCustomer(user)
  })
}

const mockCustomers = {
  async updateProfile(update: ProfileUpdate): Promise<Customer> {
    await mockDelay()
    const current = requireUser()
    const email = update.email.trim().toLowerCase()
    const clash = readDb((db) =>
      db.users.some(
        (user) => user.id !== current.id && ((email && user.email.toLowerCase() === email) || (update.mobile && user.mobile === update.mobile)),
      ),
    )
    if (clash) throw new AppError('That email or mobile number is already in use.', 409)
    return mutateCurrentUser((user) => {
      user.name = update.name.trim()
      user.email = email
      user.mobile = update.mobile
    })
  },
  async addAddress(input: AddressInput): Promise<Customer> {
    await mockDelay()
    return mutateCurrentUser((user) => {
      const makeDefault = input.isDefault || user.addresses.length === 0
      if (makeDefault) user.addresses.forEach((address) => (address.isDefault = false))
      user.addresses.push({ ...input, id: generateId('adr'), isDefault: makeDefault })
    })
  },
  async removeAddress(addressId: string): Promise<Customer> {
    await mockDelay(250)
    return mutateCurrentUser((user) => {
      const removed = user.addresses.find((address) => address.id === addressId)
      user.addresses = user.addresses.filter((address) => address.id !== addressId)
      const first = user.addresses[0]
      if (removed?.isDefault && first) first.isDefault = true
    })
  },
  async setDefaultAddress(addressId: string): Promise<Customer> {
    await mockDelay(250)
    return mutateCurrentUser((user) => {
      user.addresses.forEach((address) => (address.isDefault = address.id === addressId))
    })
  },
  async list(): Promise<CustomerSummary[]> {
    await mockDelay(400)
    requireAdmin()
    return readDb((db) =>
      db.users
        .filter((user) => user.role === 'customer')
        .map((user): CustomerSummary => {
          const orders = db.orders.filter((order) => order.customerId === user.id && order.status !== 'cancelled')
          return {
            ...toCustomer(user),
            orderCount: orders.length,
            totalSpent: orders.reduce((sum, order) => sum + order.pricing.total, 0),
            lastOrderAt: orders.map((order) => order.createdAt).sort().at(-1) ?? null,
          }
        }),
    )
  },
  async setActive(customerId: string, isActive: boolean): Promise<Customer> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const user = db.users.find((candidate) => candidate.id === customerId)
      if (!user) throw new AppError('Customer not found.', 404)
      if (user.role === 'admin') throw new AppError('Administrators cannot be deactivated here.', 403)
      user.isActive = isActive
      return toCustomer(user)
    })
  },
}

export const customerService = {
  updateProfile(update: ProfileUpdate): Promise<Customer> {
    if (env.isMockApi) return mockCustomers.updateProfile(update)
    return api.patch<ApiResponse<Customer>>('/customers/me', update).then(unwrap)
  },
  addAddress(input: AddressInput): Promise<Customer> {
    if (env.isMockApi) return mockCustomers.addAddress(input)
    return api.post<ApiResponse<Customer>>('/customers/me/addresses', input).then(unwrap)
  },
  removeAddress(addressId: string): Promise<Customer> {
    if (env.isMockApi) return mockCustomers.removeAddress(addressId)
    return api.delete<ApiResponse<Customer>>(`/customers/me/addresses/${encodeURIComponent(addressId)}`).then(unwrap)
  },
  setDefaultAddress(addressId: string): Promise<Customer> {
    if (env.isMockApi) return mockCustomers.setDefaultAddress(addressId)
    return api.patch<ApiResponse<Customer>>(`/customers/me/addresses/${encodeURIComponent(addressId)}/default`).then(unwrap)
  },
  getCustomers(): Promise<CustomerSummary[]> {
    if (env.isMockApi) return mockCustomers.list()
    return api.get<ApiResponse<CustomerSummary[]>>('/admin/customers').then(unwrap)
  },
  setCustomerActive(customerId: string, isActive: boolean): Promise<Customer> {
    if (env.isMockApi) return mockCustomers.setActive(customerId, isActive)
    return api.patch<ApiResponse<Customer>>(`/admin/customers/${encodeURIComponent(customerId)}`, { isActive }).then(unwrap)
  },
}
