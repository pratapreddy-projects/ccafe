import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string
  hint?: string
  icon: LucideIcon
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <article className="card-luxe relative overflow-hidden p-6">
      <div className="absolute -top-8 -right-8 h-28 w-28 rounded-full bg-gold-300/20" aria-hidden="true" />
      <div className="relative flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-espresso-500">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-espresso-900">{value}</p>
          {hint && <p className="mt-1 text-xs text-espresso-400">{hint}</p>}
        </div>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-espresso-900 text-gold-300">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
      </div>
    </article>
  )
}
