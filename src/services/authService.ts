import { env } from '@/config/env'
import type {
  AuthSession,
  LoginCredentials,
  OtpRequestPayload,
  OtpRequestResult,
  OtpVerifyPayload,
  RegisterPayload,
} from '@/features/auth/authTypes'
import type { ApiResponse } from '@/types/common.types'
import type { Customer } from '@/types/user.types'
import { AppError } from '@/utils/errors'
import { sha256 } from '@/utils/hash'
import { generateId } from '@/utils/id'
import { api, unwrap } from './api'
import { mockDelay, readDb, writeDb } from './mock/mockDb'
import { issueMockToken, requireUser, toCustomer } from './mock/mockSession'

const OTP_TTL_SECONDS = 300
const pendingOtps = new Map<string, { otp: string; expiresAt: number; attempts: number }>()

const hashPassword = (email: string, password: string): Promise<string> =>
  sha256(`velvetbean:${email.trim().toLowerCase()}:${password}`)

const createSession = (user: Customer): AuthSession => ({ user, ...issueMockToken(user.id) })

const mockAuth = {
  async login({ email, password }: LoginCredentials): Promise<AuthSession> {
    await mockDelay(500)
    const normalised = email.trim().toLowerCase()
    const record = readDb((db) => db.users.find((user) => user.email.toLowerCase() === normalised))
    const hash = await hashPassword(normalised, password)
    if (!record || record.passwordHash !== hash) throw new AppError('Incorrect email or password.', 401)
    if (!record.isActive) throw new AppError('This account has been deactivated. Please contact support.', 403)
    return createSession(toCustomer(record))
  },

  async register(payload: RegisterPayload): Promise<AuthSession> {
    await mockDelay(600)
    const email = payload.email.trim().toLowerCase()
    const passwordHash = await hashPassword(email, payload.password)
    const user = writeDb((db) => {
      if (db.users.some((candidate) => candidate.email.toLowerCase() === email)) {
        throw new AppError('An account with this email already exists.', 409)
      }
      if (db.users.some((candidate) => candidate.mobile === payload.mobile)) {
        throw new AppError('This mobile number is already registered.', 409)
      }
      const record = {
        id: generateId('usr'),
        name: payload.name.trim(),
        email,
        mobile: payload.mobile,
        role: 'customer' as const,
        addresses: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        passwordHash,
      }
      db.users.push(record)
      return record
    })
    return createSession(toCustomer(user))
  },

  async requestOtp({ mobile }: OtpRequestPayload): Promise<OtpRequestResult> {
    await mockDelay(500)
    const otp = String(Math.floor(100000 + Math.random() * 900000))
    pendingOtps.set(mobile, { otp, expiresAt: Date.now() + OTP_TTL_SECONDS * 1000, attempts: 0 })
    return { mobile, expiresInSeconds: OTP_TTL_SECONDS, demoOtp: otp }
  },

  async verifyOtp({ mobile, otp, name }: OtpVerifyPayload): Promise<AuthSession> {
    await mockDelay(500)
    const pending = pendingOtps.get(mobile)
    if (!pending || pending.expiresAt < Date.now()) throw new AppError('OTP expired. Please request a new one.', 400)
    if (pending.attempts >= 5) throw new AppError('Too many attempts. Please request a new OTP.', 429)
    if (pending.otp !== otp) {
      pending.attempts += 1
      throw new AppError('Invalid OTP. Please check and try again.', 400)
    }
    pendingOtps.delete(mobile)
    const user = writeDb((db) => {
      const existing = db.users.find((candidate) => candidate.mobile === mobile)
      if (existing) {
        if (!existing.isActive) throw new AppError('This account has been deactivated.', 403)
        return existing
      }
      const record = {
        id: generateId('usr'),
        name: name?.trim() || 'Coffee Lover',
        email: '',
        mobile,
        role: 'customer' as const,
        addresses: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        passwordHash: null,
      }
      db.users.push(record)
      return record
    })
    return createSession(toCustomer(user))
  },

  async googleSignIn(credential: string): Promise<AuthSession> {
    await mockDelay(500)
    // The demo API cannot verify Google ID tokens; it signs in a fixed demo Google account instead.
    const email = credential.startsWith('demo:') ? credential.slice(5) : 'google.guest@gmail.com'
    const user = writeDb((db) => {
      const existing = db.users.find((candidate) => candidate.email === email)
      if (existing) return existing
      const record = {
        id: generateId('usr'),
        name: 'Google Guest',
        email,
        mobile: '',
        role: 'customer' as const,
        addresses: [],
        isActive: true,
        createdAt: new Date().toISOString(),
        passwordHash: null,
      }
      db.users.push(record)
      return record
    })
    return createSession(toCustomer(user))
  },

  async me(): Promise<Customer> {
    await mockDelay(150)
    return toCustomer(requireUser())
  },
}

export const authService = {
  login(credentials: LoginCredentials): Promise<AuthSession> {
    if (env.isMockApi) return mockAuth.login(credentials)
    return api.post<ApiResponse<AuthSession>>('/auth/login', credentials).then(unwrap)
  },

  register(payload: RegisterPayload): Promise<AuthSession> {
    if (env.isMockApi) return mockAuth.register(payload)
    return api.post<ApiResponse<AuthSession>>('/auth/register', payload).then(unwrap)
  },

  requestOtp(payload: OtpRequestPayload): Promise<OtpRequestResult> {
    if (env.isMockApi) return mockAuth.requestOtp(payload)
    return api.post<ApiResponse<OtpRequestResult>>('/auth/otp/request', payload).then(unwrap)
  },

  verifyOtp(payload: OtpVerifyPayload): Promise<AuthSession> {
    if (env.isMockApi) return mockAuth.verifyOtp(payload)
    return api.post<ApiResponse<AuthSession>>('/auth/otp/verify', payload).then(unwrap)
  },

  /** Exchanges a Google Identity Services ID token for an app session. */
  googleSignIn(credential: string): Promise<AuthSession> {
    if (env.isMockApi) return mockAuth.googleSignIn(credential)
    return api.post<ApiResponse<AuthSession>>('/auth/google', { credential }).then(unwrap)
  },

  me(): Promise<Customer> {
    if (env.isMockApi) return mockAuth.me()
    return api.get<ApiResponse<Customer>>('/auth/me').then(unwrap)
  },

  async logout(): Promise<void> {
    if (env.isMockApi) return
    await api.post('/auth/logout')
  },
}
