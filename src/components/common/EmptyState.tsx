import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description?: string
  action?: ReactNode
  className?: string
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('card-luxe flex flex-col items-center px-6 py-16 text-center', className)}>
      <div className="mb-6 grid h-20 w-20 place-items-center rounded-full bg-beige-100 text-caramel-500">
        <Icon className="h-9 w-9" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-semibold">{title}</h2>
      {description && <p className="mt-3 max-w-md text-espresso-500">{description}</p>}
      {action && <div className="mt-8 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  )
}
