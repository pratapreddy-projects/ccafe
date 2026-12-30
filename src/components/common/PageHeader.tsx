import type { ReactNode } from 'react'
import { SmartImage } from './SmartImage'

interface PageHeaderProps {
  eyebrow?: string
  title: string
  description?: ReactNode
  image: string
  children?: ReactNode
}

export function PageHeader({ eyebrow, title, description, image, children }: PageHeaderProps) {
  return (
    <section className="relative isolate overflow-hidden bg-espresso-950 pt-32 pb-16 text-cream-50 md:pt-40 md:pb-20">
      <SmartImage src={image} alt="" priority wrapperClassName="absolute inset-0 -z-10 bg-espresso-950" className="opacity-35" sizes="100vw" />
      <div className="absolute inset-0 -z-10 bg-linear-to-b from-espresso-950/60 via-espresso-950/40 to-espresso-950" aria-hidden="true" />
      <div className="container-luxe">
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h1 className="text-4xl font-semibold md:text-6xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-lg text-cream-200/80">{description}</p>}
        {children}
      </div>
    </section>
  )
}
