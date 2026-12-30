import { isAxiosError } from 'axios'
import type { ApiErrorPayload } from '@/types/common.types'

export class AppError extends Error {
  readonly statusCode: number
  readonly code?: string

  constructor(message: string, statusCode = 400, code?: string) {
    super(message)
    this.name = 'AppError'
    this.statusCode = statusCode
    this.code = code
  }
}

const isApiErrorPayload = (value: unknown): value is ApiErrorPayload =>
  typeof value === 'object' && value !== null && 'message' in value && typeof value.message === 'string'

/** Normalises any thrown value into a user-facing message. */
export const getErrorMessage = (error: unknown, fallback = 'Something went wrong. Please try again.'): string => {
  if (isAxiosError(error)) {
    const payload: unknown = error.response?.data
    if (isApiErrorPayload(payload)) return payload.message
    if (error.code === 'ECONNABORTED') return 'The request timed out. Please try again.'
    if (!error.response) return 'Unable to reach the server. Check your connection.'
    return fallback
  }
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string' && error) return error
  return fallback
}
