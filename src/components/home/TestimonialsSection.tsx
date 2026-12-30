import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { useEffect, useState } from 'react'
import { RatingStars } from '@/components/common/RatingStars'
import { SectionHeading } from '@/components/common/SectionHeading'
import { TESTIMONIALS } from '@/data/homeContent'
import { cn } from '@/utils/cn'

export function TestimonialsSection() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = TESTIMONIALS.length
  const testimonial = TESTIMONIALS[index]

  useEffect(() => {
    if (paused) return undefined
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % total), 6000)
    return () => window.clearInterval(timer)
  }, [paused, total])

  const go = (delta: number) => setIndex((current) => (current + delta + total) % total)

  return (
    <section aria-labelledby="testimonials-title" className="py-20 md:py-28">
      <div className="container-luxe">
        <SectionHeading id="testimonials-title" eyebrow="Customer love" title="Stories from our regulars" align="center" />
        <div
          className="card-luxe relative mx-auto max-w-4xl px-6 py-12 text-center md:px-16 md:py-16"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          aria-roledescription="carousel"
        >
          <Quote className="mx-auto h-12 w-12 text-gold-400" aria-hidden="true" />
          <div className="min-h-56 md:min-h-44" aria-live="polite">
            <AnimatePresence mode="wait">
              {testimonial && (
                <motion.figure
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.4 }}
                >
                  <blockquote className="mt-6 font-display text-xl leading-relaxed text-espresso-800 italic md:text-2xl">
                    “{testimonial.quote}”
                  </blockquote>
                  <figcaption className="mt-8 flex flex-col items-center gap-2">
                    <RatingStars rating={testimonial.rating} />
                    <span className="font-semibold text-espresso-900">{testimonial.name}</span>
                    <span className="text-sm text-espresso-500">{testimonial.role}</span>
                  </figcaption>
                </motion.figure>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous testimonial"
              className="grid h-11 w-11 place-items-center rounded-full border border-beige-300 transition hover:bg-espresso-900 hover:text-cream-50"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {TESTIMONIALS.map((item, dotIndex) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIndex(dotIndex)}
                  aria-label={`Show testimonial ${dotIndex + 1} of ${total}`}
                  aria-current={dotIndex === index}
                  className={cn('h-2.5 rounded-full transition-all', dotIndex === index ? 'w-8 bg-gold-500' : 'w-2.5 bg-beige-300')}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next testimonial"
              className="grid h-11 w-11 place-items-center rounded-full border border-beige-300 transition hover:bg-espresso-900 hover:text-cream-50"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
