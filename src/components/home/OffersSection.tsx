import { motion } from 'framer-motion'
import { Copy, Gift, Percent } from 'lucide-react'
import { useEffect } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { SectionHeading } from '@/components/common/SectionHeading'
import { Skeleton } from '@/components/common/Skeleton'
import { SmartImage } from '@/components/common/SmartImage'
import { fetchOffers, selectOffers, selectOffersStatus } from '@/features/cart/cartSlice'
import { HOME_IMAGES } from '@/data/homeContent'
import { useToast } from '@/hooks/useToast'
import { formatCurrency, formatDate } from '@/utils/format'

export function OffersSection() {
  const dispatch = useAppDispatch()
  const offers = useAppSelector(selectOffers)
  const status = useAppSelector(selectOffersStatus)
  const toast = useToast()

  useEffect(() => {
    void dispatch(fetchOffers())
  }, [dispatch])

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      toast.success(`Code ${code} copied`, 'Apply it in your cart at checkout.')
    } catch {
      toast.info(`Use code ${code}`, 'Enter it in your cart to redeem.')
    }
  }

  return (
    <section id="offers" aria-labelledby="offers-title" className="scroll-mt-24 py-20 md:py-28">
      <div className="container-luxe grid items-center gap-12 lg:grid-cols-2">
        <div className="relative hidden lg:block">
          <SmartImage src={HOME_IMAGES.offers} alt="Friends toasting with lattes" wrapperClassName="aspect-4/5 rounded-[2.5rem] shadow-luxe" sizes="50vw" />
          <div className="absolute -right-6 -bottom-6 rounded-3xl bg-espresso-900 p-6 text-cream-50 shadow-luxe">
            <p className="font-display text-5xl font-semibold text-gold-300">20%</p>
            <p className="text-sm text-cream-200/70">off your weekend treat</p>
          </div>
        </div>
        <div>
          <SectionHeading
            id="offers-title"
            eyebrow="Special offers"
            title={
              <>
                Sip more, <span className="text-caramel-500 italic">spend less</span>
              </>
            }
            description="Exclusive codes for our coffee community. Tap a code to copy it, then apply it in your cart."
            className="mb-8!"
          />
          <ul className="space-y-4">
            {status !== 'succeeded' && offers.length === 0
              ? Array.from({ length: 3 }, (_, index) => <Skeleton key={index} className="h-24" />)
              : offers.map((offer, index) => (
                  <motion.li
                    key={offer.id}
                    initial={{ opacity: 0, x: 30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="card-luxe flex items-center gap-4 p-5"
                  >
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-gold-300 to-caramel-500 text-espresso-950">
                      {offer.type === 'percentage' ? <Percent className="h-6 w-6" aria-hidden="true" /> : <Gift className="h-6 w-6" aria-hidden="true" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-espresso-900">{offer.description}</p>
                      <p className="text-xs text-espresso-400">
                        Min. order {formatCurrency(offer.minOrderValue)} · valid till {formatDate(offer.expiresAt)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void copyCode(offer.code)}
                      className="group flex shrink-0 items-center gap-2 rounded-xl border-2 border-dashed border-gold-500 px-3 py-2 font-mono text-sm font-bold tracking-wider text-espresso-900 transition hover:bg-gold-200/40"
                      aria-label={`Copy coupon code ${offer.code}`}
                    >
                      {offer.code}
                      <Copy className="h-4 w-4 text-caramel-600" aria-hidden="true" />
                    </button>
                  </motion.li>
                ))}
            {status === 'succeeded' && offers.length === 0 && <li className="text-espresso-500">No offers running right now — check back soon!</li>}
          </ul>
        </div>
      </div>
    </section>
  )
}
