export type ID = string
export type ISODateString = string
export type Nullable<T> = T | null

export type AsyncStatus = 'idle' | 'loading' | 'succeeded' | 'failed'

export interface AsyncState {
  status: AsyncStatus
  error: string | null
}

/** Envelope returned by every NestJS endpoint. */
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta
}

export interface ApiErrorPayload {
  message: string
  statusCode?: number
  code?: string
  errors?: Record<string, string[]>
}

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

/** Thunk config for rejected payloads typed as a string message. */
export interface RejectValue {
  rejectValue: string
}
