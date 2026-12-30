import { motion } from 'framer-motion'
import { Award, Flame, Leaf, Truck } from 'lucide-react'
import { SectionHeading } from '@/components/common/SectionHeading'
import { SmartImage } from '@/components/common/SmartImage'
import { HOME_IMAGES, WHY_CHOOSE_US, type Highlight } from '@/data/homeContent'

const ICONS: Record<Highlight['icon'], typeof Leaf> = { leaf: Leaf, flame: Flame, award: Award, truck: Truck }

export function WhyChooseUsSection() {
  return (
    <section aria-labelledby="why-title" className="relative isolate overflow-hidden bg-espresso-950 py-20 text-cream-50 md:py-28">
      <SmartImage src={HOME_IMAGES.interior} alt="" sizes="100vw" wrapperClassName="absolute inset-0 -z-10 bg-espresso-950" className="opacity-20" />
      <div className="container-luxe">
        <SectionHeading
          id="why-title"
          eyebrow="Why choose us"
          title={
            <>
              Crafted for those who <span className="text-gradient-gold italic">savour</span>
            </>
          }
          description="Every detail — from farm to foam — is considered so that your cup is exceptional, every single time."
          tone="light"
          align="center"
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item, index) => {
            const Icon = ICONS[item.icon]
            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1, duration: 0.6 }}
                className="rounded-3xl border border-cream-200/10 bg-espresso-900/60 p-8 backdrop-blur transition hover:-translate-y-1 hover:border-gold-500/40"
              >
                <span className="grid h-14 w-14 place-items-center rounded-2xl bg-linear-to-br from-gold-300 to-caramel-500 text-espresso-950">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-2xl font-semibold">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-cream-200/70">{item.description}</p>
              </motion.article>
            )
          })}
        </div>
      </div>
    </section>
  )
}
