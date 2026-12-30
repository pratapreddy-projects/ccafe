import { cn } from '@/utils/cn'

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-2xl', className)} />
}

export function ProductCardSkeleton() {
  return (
    <div className="card-luxe overflow-hidden p-3">
      <Skeleton className="aspect-4/5 w-full rounded-2xl" />
      <div className="space-y-3 p-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-9 w-full rounded-full" />
      </div>
    </div>
  )
}
