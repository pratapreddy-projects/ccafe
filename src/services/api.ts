import axios, { AxiosHeaders, isAxiosError, type AxiosError, type AxiosInstance } from 'axios'
import { env } from '@/config/env'
import type { ApiResponse } from '@/types/common.types'
import { getErrorMessage } from '@/utils/errors'

type TokenGetter = () => string | null
type UnauthorizedHandler = () => void

let getToken: TokenGetter = () => null
let onUnauthorized: UnauthorizedHandler = () => undefined

/** Wires the API client to the store without creating an import cycle. */
export const configureApiAuth = (options: { getToken: TokenGetter; onUnauthorized: UnauthorizedHandler }): void => {
  getToken = options.getToken
  onUnauthorized = options.onUnauthorized
}

export const getAuthToken = (): string | null => getToken()

export const api: AxiosInstance = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: env.apiTimeoutMs,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

api.interceptors.request.use((config) => {
  const headers = AxiosHeaders.from(config.headers)
  const token = getToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)
  headers.set('X-Request-Id', crypto.randomUUID())
  config.headers = headers
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) onUnauthorized()
    return Promise.reject(new Error(getErrorMessage(error)))
  },
)

/** Unwraps the `{ success, data }` envelope returned by the NestJS API. */
export const unwrap = <T>(response: { data: ApiResponse<T> }): T => {
  if (!response.data.success) throw new Error(response.data.message ?? 'Request failed')
  return response.data.data
}

export { isAxiosError }
