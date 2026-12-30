import { Clock, MapPin, Truck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import type { UseFormReturn } from 'react-hook-form'
import { SelectField, TextAreaField, TextField } from '@/components/common/FormField'
import { ESTIMATED_MINUTES, MAX_TABLE_NUMBER } from '@/constants/orders'
import { FREE_DELIVERY_THRESHOLD } from '@/constants/pricing'
import type { CheckoutFormValues } from '@/features/checkout/checkoutSchema'
import type { Address } from '@/types/user.types'
import { cn } from '@/utils/cn'
import { formatCurrency, formatTimeSlot } from '@/utils/format'

type CheckoutForm = UseFormReturn<CheckoutFormValues>

const toOptions = (slots: string[], includeAsap: boolean) => [
  ...(includeAsap ? [{ value: 'asap', label: 'As soon as possible' }] : []),
  ...slots.map((slot) => ({ value: slot, label: formatTimeSlot(slot) })),
]

function InfoPill({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-2xl bg-beige-100 px-4 py-3 text-sm text-espresso-700">
      <Icon className="h-4 w-4 shrink-0 text-caramel-600" aria-hidden="true" />
      <span>{children}</span>
    </p>
  )
}

export function DineInFields({ form, timeSlots }: { form: CheckoutForm; timeSlots: string[] }) {
  const {
    register,
    formState: { errors },
  } = form
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField label="Your name" autoComplete="name" required error={errors.customerName?.message} {...register('customerName')} />
      <TextField
        label="Table number"
        type="number"
        inputMode="numeric"
        min={1}
        max={MAX_TABLE_NUMBER}
        required
        hint={`Find it on the brass plate at your table (1–${MAX_TABLE_NUMBER})`}
        error={errors.tableNumber?.message}
        {...register('tableNumber')}
      />
      <SelectField
        label="Preferred serving time"
        required
        options={toOptions(timeSlots, true)}
        error={errors.servingTime?.message}
        containerClassName="sm:col-span-2"
        {...register('servingTime')}
      />
      <TextAreaField
        label="Special instructions"
        placeholder="Allergies, extra hot, birthday candle…"
        error={errors.specialInstructions?.message}
        containerClassName="sm:col-span-2"
        {...register('specialInstructions')}
      />
      <div className="sm:col-span-2">
        <InfoPill icon={Clock}>Freshly prepared and served at your table in about {ESTIMATED_MINUTES['dine-in']} minutes.</InfoPill>
      </div>
    </div>
  )
}

export function TakeawayFields({ form, timeSlots, prepMinutes }: { form: CheckoutForm; timeSlots: string[]; prepMinutes: number }) {
  const {
    register,
    formState: { errors },
  } = form
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField label="Full name" autoComplete="name" required error={errors.customerName?.message} {...register('customerName')} />
      <TextField
        label="Mobile number"
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        required
        hint="We'll text you when it's ready"
        error={errors.mobile?.message}
        {...register('mobile')}
      />
      <TextField label="Email (for receipt)" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
      <SelectField label="Pickup time" required options={toOptions(timeSlots, true)} error={errors.pickupTime?.message} {...register('pickupTime')} />
      <TextAreaField
        label="Special instructions"
        placeholder="Extra sleeve, separate bags…"
        error={errors.specialInstructions?.message}
        containerClassName="sm:col-span-2"
        {...register('specialInstructions')}
      />
      <div className="sm:col-span-2">
        <InfoPill icon={Clock}>
          Estimated preparation time: <strong>{prepMinutes} minutes</strong> after you place the order.
        </InfoPill>
      </div>
    </div>
  )
}

interface DeliveryFieldsProps {
  form: CheckoutForm
  timeSlots: string[]
  deliveryCharge: number
  addresses: Address[]
}

export function DeliveryFields({ form, timeSlots, deliveryCharge, addresses }: DeliveryFieldsProps) {
  const {
    register,
    setValue,
    formState: { errors },
  } = form

  const applyAddress = (address: Address) => {
    const options = { shouldValidate: true, shouldDirty: true } as const
    setValue('customerName', address.fullName, options)
    setValue('mobile', address.mobile, options)
    setValue('line1', address.line1, options)
    setValue('line2', address.line2 ?? '', options)
    setValue('landmark', address.landmark ?? '', options)
    setValue('city', address.city, options)
    setValue('pincode', address.pincode, options)
  }

  return (
    <div className="space-y-5">
      {addresses.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-medium text-espresso-700">Deliver to a saved address</p>
          <div className="flex flex-wrap gap-2">
            {addresses.map((address) => (
              <button
                key={address.id}
                type="button"
                onClick={() => applyAddress(address)}
                className={cn(
                  'flex items-center gap-2 rounded-2xl border border-beige-300 bg-cream-50 px-4 py-2.5 text-left text-sm transition hover:border-espresso-700',
                )}
              >
                <MapPin className="h-4 w-4 shrink-0 text-caramel-500" aria-hidden="true" />
                <span>
                  <span className="block font-semibold">{address.label}</span>
                  <span className="block max-w-48 truncate text-xs text-espresso-500">
                    {address.line1}, {address.pincode}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" required error={errors.customerName?.message} {...register('customerName')} />
        <TextField
          label="Mobile number"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          maxLength={10}
          required
          error={errors.mobile?.message}
          {...register('mobile')}
        />
        <TextField
          label="Flat / house no., building, street"
          autoComplete="address-line1"
          required
          error={errors.line1?.message}
          containerClassName="sm:col-span-2"
          {...register('line1')}
        />
        <TextField label="Area / locality" autoComplete="address-line2" error={errors.line2?.message} {...register('line2')} />
        <TextField label="Landmark" error={errors.landmark?.message} {...register('landmark')} />
        <TextField label="City" autoComplete="address-level2" required error={errors.city?.message} {...register('city')} />
        <TextField
          label="Pincode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          required
          error={errors.pincode?.message}
          {...register('pincode')}
        />
        <SelectField
          label="Preferred delivery time"
          required
          options={toOptions(timeSlots, true)}
          error={errors.preferredTime?.message}
          containerClassName="sm:col-span-2"
          {...register('preferredTime')}
        />
        <TextAreaField
          label="Delivery instructions"
          placeholder="Ring the bell, leave with security…"
          error={errors.deliveryInstructions?.message}
          containerClassName="sm:col-span-2"
          {...register('deliveryInstructions')}
        />
      </div>
      <InfoPill icon={Truck}>
        Delivery charges:{' '}
        <strong>{deliveryCharge === 0 ? 'FREE' : formatCurrency(deliveryCharge)}</strong>
        {deliveryCharge > 0 && ` · free on orders above ${formatCurrency(FREE_DELIVERY_THRESHOLD)}`} · arrives in ~{ESTIMATED_MINUTES.delivery}{' '}
        minutes
      </InfoPill>
    </div>
  )
}
