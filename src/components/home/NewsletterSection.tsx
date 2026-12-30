import { zodResolver } from '@hookform/resolvers/zod'
import { Mail, Send } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/common/Button'
import { SmartImage } from '@/components/common/SmartImage'
import { HOME_IMAGES } from '@/data/homeContent'
import { useToast } from '@/hooks/useToast'
import { newsletterService } from '@/services/newsletterService'
import { getErrorMessage } from '@/utils/errors'
import { inputClasses } from '@/utils/styles'

const newsletterSchema = z.object({ email: z.email('Please enter a valid email address') })
type NewsletterValues = z.infer<typeof newsletterSchema>

export function NewsletterSection() {
  const toast = useToast()
  const [subscribed, setSubscribed] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({ resolver: zodResolver(newsletterSchema), defaultValues: { email: '' } })

  const onSubmit = async ({ email }: NewsletterValues) => {
    try {
      await newsletterService.subscribe(email)
      setSubscribed(true)
      reset()
      toast.success('Welcome to the Velvet circle!', 'Look out for WELCOME10 in your inbox.')
    } catch (error) {
      toast.error('Subscription failed', getErrorMessage(error))
    }
  }

  return (
    <section aria-labelledby="newsletter-title" className="px-4 pb-20 md:pb-28">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] bg-espresso-900 px-6 py-16 text-center text-cream-50 shadow-luxe md:px-16 md:py-20">
        <SmartImage src={HOME_IMAGES.newsletter} alt="" sizes="100vw" wrapperClassName="absolute inset-0 -z-10 bg-espresso-900" className="opacity-25" />
        <Mail className="mx-auto h-10 w-10 text-gold-400" aria-hidden="true" />
        <h2 id="newsletter-title" className="mt-6 text-3xl font-semibold md:text-5xl">
          Join the <span className="text-gradient-gold italic">Velvet circle</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-cream-200/80">
          New roasts, brewing guides and members-only offers — delivered once a fortnight. Unsubscribe anytime.
        </p>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="mx-auto mt-10 max-w-lg">
          <div className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              aria-invalid={errors.email ? true : undefined}
              aria-describedby={errors.email ? 'newsletter-error' : undefined}
              className={inputClasses(Boolean(errors.email), 'h-14 rounded-full bg-cream-50/95 px-6')}
              {...register('email')}
            />
            <Button type="submit" size="lg" isLoading={isSubmitting} leftIcon={<Send className="h-4 w-4" />} className="shrink-0">
              Subscribe
            </Button>
          </div>
          {errors.email && (
            <p id="newsletter-error" role="alert" className="mt-3 text-sm text-red-300">
              {errors.email.message}
            </p>
          )}
          {subscribed && !errors.email && (
            <output className="mt-3 block text-sm text-gold-300">You&apos;re subscribed — thank you!</output>
          )}
        </form>
      </div>
    </section>
  )
}
