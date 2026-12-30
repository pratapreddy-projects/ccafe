import type { DemoUserRecord } from '@/data/users'
import type { Customer } from '@/types/user.types'
import { AppError } from '@/utils/errors'
import { getAuthToken } from '../api'
import { readDb } from './mockDb'

const TOKEN_TTL_MS = 1000 * 60 * 60 * 8

/** Opaque demo token. A real backend issues signed JWTs / httpOnly cookies. */
export const issueMockToken = (userId: string): { token: string; expiresAt: string } => {
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS).toISOString()
  const token = `demo.${btoa(JSON.stringify({ sub: userId, exp: expiresAt }))}.${crypto.randomUUID()}`
  return { token, expiresAt }
}

const decodeToken = (token: string): { sub: string; exp: string } | null => {
  try {
    const [, payload] = token.split('.')
    if (!payload) return null
    const parsed: unknown = JSON.parse(atob(payload))
    if (typeof parsed === 'object' && parsed !== null && 'sub' in parsed && 'exp' in parsed) {
      const { sub, exp } = parsed
      if (typeof sub === 'string' && typeof exp === 'string') return { sub, exp }
    }
    return null
  } catch {
    return null
  }
}

export const toCustomer = ({ passwordHash: _passwordHash, ...user }: DemoUserRecord): Customer => user

export const requireUser = (): DemoUserRecord => {
  const token = getAuthToken()
  const decoded = token ? decodeToken(token) : null
  if (!decoded || new Date(decoded.exp).getTime() < Date.now()) {
    throw new AppError('Your session has expired. Please sign in again.', 401)
  }
  const user = readDb((db) => db.users.find((candidate) => candidate.id === decoded.sub))
  if (!user || !user.isActive) throw new AppError('Account not found or disabled.', 401)
  return user
}

export const requireAdmin = (): DemoUserRecord => {
  const user = requireUser()
  if (user.role !== 'admin') throw new AppError('Administrator access required.', 403)
  return user
}
