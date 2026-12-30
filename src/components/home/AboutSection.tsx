import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/common/SmartImage'
import { HOME_IMAGES } from '@/data/homeContent'
import { buttonClasses } from '@/utils/styles'

const MILESTONES = [
  { value: '14', label: 'Partner estates' },
  { value: '48h', label: 'Roast to cup' },
  { value: '9', label: 'Brew methods' },
] as const

export function AboutSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-24 overflow-hidden bg-beige-100 py-20 md:py-28">
      <div className="container-luxe grid items-center gap-16 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="relative"
        >
          <SmartImage
            src={HOME_IMAGES.about}
            alt="Barista pouring latte art at the Velvet Bean bar"
            wrapperClassName="aspect-4/5 w-4/5 rounded-[2.5rem] shadow-luxe"
            sizes="(min-width: 1024px) 40vw, 80vw"
          />
          <SmartImage
            src={HOME_IMAGES.aboutSecondary}
            alt="Freshly ground coffee in portafilters on a wooden board"
            wrapperClassName="absolute right-0 -bottom-10 aspect-square w-1/2 rounded-[2rem] border-8 border-beige-100 shadow-luxe"
            sizes="(min-width: 1024px) 20vw, 50vw"
          />
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
          <p className="eyebrow mb-3">About our coffee</p>
          <h2 id="about-title" className="text-3xl leading-tight font-semibold md:text-5xl">
            Grown with patience. <span className="text-caramel-500 italic">Roasted with love.</span>
          </h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-espresso-600">
            <p>
              Velvet Bean began as a ten-seat espresso bar in Indiranagar with one obsession — doing justice to the extraordinary coffee
              grown in India&apos;s hills.
            </p>
            <p>
              Today we work directly with fourteen family estates in Chikmagalur, Coorg and the Baba Budangiri hills, alongside a few
              cherished partners in Ethiopia. Every lot is cupped, profiled and roasted in small batches at our Bengaluru roastery.
            </p>
          </div>
          <dl className="mt-10 grid grid-cols-3 gap-6">
            {MILESTONES.map((milestone) => (
              <div key={milestone.label} className="border-l-2 border-gold-500 pl-4">
                <dt className="text-xs tracking-wide text-espresso-500 uppercase">{milestone.label}</dt>
                <dd className="font-display text-3xl font-semibold text-espresso-900">{milestone.value}</dd>
              </div>
            ))}
          </dl>
          <Link to="/menu?category=coffee-beans" className={buttonClasses('dark', 'lg', 'mt-10')}>
            Shop our beans <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  )
}
