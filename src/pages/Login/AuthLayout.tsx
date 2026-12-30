import type { ReactNode } from 'react'
import { SmartImage } from '@/components/common/SmartImage'
import { HOME_IMAGES } from '@/data/homeContent'

export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="grid min-h-screen pt-20 lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <SmartImage src={HOME_IMAGES.auth} alt="Inside the Velvet Bean café" priority sizes="50vw" wrapperClassName="absolute inset-0" />
        <div className="absolute inset-0 bg-linear-to-t from-espresso-950 via-espresso-950/40 to-transparent" aria-hidden="true" />
        <div className="absolute inset-x-0 bottom-0 p-12 text-cream-50">
          <p className="eyebrow mb-3">Members enjoy more</p>
          <p className="font-display text-4xl leading-tight font-semibold">
            Faster checkout, saved addresses, order tracking and <span className="text-gradient-gold italic">exclusive offers.</span>
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-semibold">{title}</h1>
          <p className="mt-2 text-espresso-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  )
}
