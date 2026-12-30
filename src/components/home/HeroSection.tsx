import { motion } from 'framer-motion'
import { ArrowRight, ChevronDown, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SmartImage } from '@/components/common/SmartImage'
import { HERO_STATS, HOME_IMAGES } from '@/data/homeContent'
import { buttonClasses } from '@/utils/styles'

export function HeroSection() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-espresso-950 text-cream-50">
      <SmartImage
        src={HOME_IMAGES.hero}
        alt="Freshly brewed coffee in a white cup surrounded by roasted beans"
        priority
        sizes="100vw"
        wrapperClassName="absolute inset-0 -z-20 bg-espresso-950"
        className="object-[70%_center]"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-espresso-950 via-espresso-950/80 to-espresso-950/20" aria-hidden="true" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-espresso-950 to-transparent" aria-hidden="true" />

      <div className="container-luxe pt-28 pb-20">
        <div className="max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-espresso-900/50 px-4 py-2 text-xs tracking-[0.25em] text-gold-300 uppercase backdrop-blur"
          >
            <Star className="h-3.5 w-3.5 fill-gold-400 text-gold-400" aria-hidden="true" /> Specialty coffee roasters · Est. 2016
          </motion.p>
          <motion.h1
            id="hero-title"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-5xl leading-[1.05] font-semibold sm:text-6xl lg:text-7xl xl:text-8xl"
          >
            Every Cup <br />
            <span className="text-gradient-gold italic">Tells a Story.</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25 }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-cream-200/80 md:text-xl"
          >
            From shade-grown estates in the Western Ghats to your table — Velvet Bean roasts in small batches and hand-crafts every cup
            for dine-in, takeaway or delivery to your door.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="mt-10 flex flex-wrap gap-4"
          >
            <Link to="/menu" className={buttonClasses('primary', 'lg')}>
              Shop Now <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link to="/#categories" className={buttonClasses('outline-light', 'lg')}>
              Explore Menu
            </Link>
          </motion.div>
          <motion.dl
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="mt-16 grid max-w-lg grid-cols-3 gap-6 border-t border-cream-200/15 pt-8"
          >
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-display text-3xl font-semibold text-gold-300 md:text-4xl">{stat.value}</dd>
                <dd className="mt-1 text-xs tracking-wide text-cream-200/60">{stat.label}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </div>
      <Link
        to="/#categories"
        aria-label="Scroll to categories"
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 animate-bounce text-cream-200/60 transition hover:text-gold-300 md:block"
      >
        <ChevronDown className="h-7 w-7" />
      </Link>
    </section>
  )
}
