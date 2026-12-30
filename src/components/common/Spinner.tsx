import { LoaderCircle } from 'lucide-react'
import { cn } from '@/utils/cn'

const SIZES = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' } as const

export function Spinner({ size = 'md', className }: { size?: keyof typeof SIZES; className?: string }) {
  return <LoaderCircle aria-hidden="true" className={cn('animate-spin', SIZES[size], className)} />
}

export function PageLoader({ label = 'Brewing…' }: { label?: string }) {
  return (
    <output className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-espresso-500">
      <Spinner size="lg" className="text-gold-500" />
      <span className="font-display text-lg italic">{label}</span>
    </output>
  )
}
