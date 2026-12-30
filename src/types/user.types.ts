import type { ID, ISODateString } from './common.types'

export type UserRole = 'customer' | 'admin'

export type AddressLabel = 'Home' | 'Work' | 'Other'

export interface Address {
  id: ID
  label: AddressLabel
  fullName: string
  mobile: string
  line1: string
  line2?: string
  landmark?: string
  city: string
  pincode: string
  isDefault: boolean
}

export type AddressInput = Omit<Address, 'id'>

export interface Customer {
  id: ID
  name: string
  email: string
  mobile: string
  role: UserRole
  addresses: Address[]
  isActive: boolean
  createdAt: ISODateString
}

export type ProfileUpdate = Pick<Customer, 'name' | 'email' | 'mobile'>

/** Customer row as returned by the admin customers endpoint. */
export interface CustomerSummary extends Customer {
  orderCount: number
  totalSpent: number
  lastOrderAt: ISODateString | null
}
