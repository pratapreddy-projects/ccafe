import type { AsyncStatus } from '@/types/common.types'
import type { Customer } from '@/types/user.types'

export type AuthMethod = 'email' | 'otp' | 'google'

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  mobile: string
  password: string
}

export interface OtpRequestPayload {
  mobile: string
}

export interface OtpRequestResult {
  mobile: string
  expiresInSeconds: number
  /** Only populated by the demo API so the flow can be tested without SMS. */
  demoOtp?: string
}

export interface OtpVerifyPayload {
  mobile: string
  otp: string
  name?: string
}

export interface AuthSession {
  user: Customer
  token: string
  expiresAt: string
}

export interface AuthState {
  user: Customer | null
  token: string | null
  expiresAt: string | null
  status: AsyncStatus
  error: string | null
  otp: {
    status: AsyncStatus
    mobile: string | null
    expiresAt: string | null
  }
  profileStatus: AsyncStatus
}
