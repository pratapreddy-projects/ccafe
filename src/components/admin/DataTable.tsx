import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
}

interface DataTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  getRowKey: (row: T) => string
  caption: string
  isLoading?: boolean
  emptyMessage?: string
}

/** Generic, accessible admin table. */
export function DataTable<T>({ columns, rows, getRowKey, caption, isLoading = false, emptyMessage = 'Nothing to show yet.' }: DataTableProps<T>) {
  return (
    <div className="card-luxe overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-beige-100/70 text-xs tracking-wider text-espresso-500 uppercase">
            <tr>
              {columns.map((column) => (
                <th key={column.key} scope="col" className={cn('px-5 py-4 font-semibold', column.className)}>
                  {column.header || <span className="sr-only">Actions</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-200">
            {isLoading && rows.length === 0 ? (
              Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                  <td colSpan={columns.length} className="px-5 py-4">
                    <span className="sr-only">Loading…</span>
                    <div className="skeleton h-6 rounded-lg" aria-hidden="true" />
                  </td>
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center text-espresso-500">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={getRowKey(row)} className="transition hover:bg-cream-200/50">
                  {columns.map((column) => (
                    <td key={column.key} className={cn('px-5 py-4 align-middle', column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
