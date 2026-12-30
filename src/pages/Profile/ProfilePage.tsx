import { zodResolver } from '@hookform/resolvers/zod'
import { Heart, LogOut, MapPin, Package, Plus, Star, Trash2, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useSearchParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { CheckboxField, SelectField, TextField } from '@/components/common/FormField'
import { Modal } from '@/components/common/Modal'
import { PageHeader } from '@/components/common/PageHeader'
import { OrderHistory } from '@/components/orders/OrderHistory'
import { WishlistContent } from '@/components/products/WishlistContent'
import { photo } from '@/data/images'
import { addressSchema, profileSchema, type AddressFormValues, type ProfileFormValues } from '@/features/auth/authSchemas'
import {
  addAddress,
  removeAddress,
  selectCurrentUser,
  selectProfileStatus,
  setDefaultAddress,
  updateProfile,
} from '@/features/auth/authSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useLogout } from '@/hooks/useLogout'
import { useToast } from '@/hooks/useToast'
import type { Customer } from '@/types/user.types'
import { cn } from '@/utils/cn'
import { formatDate } from '@/utils/format'

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'addresses', label: 'Addresses', icon: MapPin },
  { id: 'orders', label: 'Order history', icon: Package },
  { id: 'wishlist', label: 'Wishlist', icon: Heart },
] as const
type TabId = (typeof TABS)[number]['id']
const isTab = (value: string | null): value is TabId => TABS.some((tab) => tab.id === value)

function ProfileForm({ user }: { user: Customer }) {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const status = useAppSelector(selectProfileStatus)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email, mobile: user.mobile },
  })

  const onSubmit = async (values: ProfileFormValues) => {
    const result = await dispatch(updateProfile(values))
    if (updateProfile.fulfilled.match(result)) {
      reset({ name: result.payload.name, email: result.payload.email, mobile: result.payload.mobile })
      toast.success('Profile updated')
    } else toast.error('Could not update profile', result.payload)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="card-luxe space-y-6 p-6 md:p-8">
      <div className="flex items-center gap-4">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-linear-to-br from-gold-300 to-caramel-500 font-display text-2xl font-semibold text-espresso-950">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="text-xl font-semibold">{user.name}</p>
          <p className="text-sm text-espresso-500">Member since {formatDate(user.createdAt)}</p>
        </div>
        {user.role === 'admin' && <Badge tone="gold">Admin</Badge>}
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Full name" autoComplete="name" required error={errors.name?.message} containerClassName="sm:col-span-2" {...register('name')} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
        <TextField
          label="Mobile"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="tel-national"
          error={errors.mobile?.message}
          {...register('mobile')}
        />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" disabled={!isDirty} onClick={() => reset()}>
          Discard
        </Button>
        <Button type="submit" variant="dark" disabled={!isDirty} isLoading={status === 'loading'}>
          Save changes
        </Button>
      </div>
    </form>
  )
}

function AddressBook({ user }: { user: Customer }) {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const status = useAppSelector(selectProfileStatus)
  const [isAdding, setIsAdding] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: 'Home',
      fullName: user.name,
      mobile: user.mobile,
      line1: '',
      line2: '',
      landmark: '',
      city: 'Bengaluru',
      pincode: '',
      isDefault: user.addresses.length === 0,
    },
  })

  const onSubmit = async (values: AddressFormValues) => {
    const result = await dispatch(addAddress(values))
    if (addAddress.fulfilled.match(result)) {
      toast.success('Address saved')
      setIsAdding(false)
      reset()
    } else toast.error('Could not save address', result.payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-espresso-500">{user.addresses.length} saved address{user.addresses.length === 1 ? '' : 'es'}</p>
        <Button variant="dark" size="sm" onClick={() => setIsAdding(true)} leftIcon={<Plus className="h-4 w-4" />}>
          Add address
        </Button>
      </div>
      {user.addresses.length === 0 ? (
        <p className="card-luxe p-8 text-center text-espresso-500">No saved addresses yet. Add one for one-tap delivery checkout.</p>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {user.addresses.map((address) => (
            <li key={address.id} className={cn('card-luxe flex flex-col p-5', address.isDefault && 'ring-2 ring-gold-400')}>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-caramel-500" aria-hidden="true" />
                <p className="font-semibold">{address.label}</p>
                {address.isDefault && <Badge tone="gold">Default</Badge>}
              </div>
              <p className="mt-3 text-sm text-espresso-700">
                {address.fullName} · {address.mobile}
              </p>
              <p className="mt-1 text-sm text-espresso-500">
                {[address.line1, address.line2, address.landmark, address.city].filter(Boolean).join(', ')} – {address.pincode}
              </p>
              <div className="mt-4 flex gap-2">
                {!address.isDefault && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => void dispatch(setDefaultAddress(address.id))}
                    leftIcon={<Star className="h-4 w-4" />}
                  >
                    Make default
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-red-700"
                  onClick={() => void dispatch(removeAddress(address.id))}
                  leftIcon={<Trash2 className="h-4 w-4" />}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Modal isOpen={isAdding} onClose={() => setIsAdding(false)} title="Add a new address" size="md">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
          <SelectField
            label="Label"
            options={[
              { value: 'Home', label: 'Home' },
              { value: 'Work', label: 'Work' },
              { value: 'Other', label: 'Other' },
            ]}
            error={errors.label?.message}
            {...register('label')}
          />
          <TextField label="Recipient name" required error={errors.fullName?.message} {...register('fullName')} />
          <TextField label="Mobile" type="tel" maxLength={10} inputMode="numeric" required error={errors.mobile?.message} {...register('mobile')} />
          <TextField label="Pincode" maxLength={6} inputMode="numeric" required error={errors.pincode?.message} {...register('pincode')} />
          <TextField
            label="Flat / house no., building, street"
            required
            error={errors.line1?.message}
            containerClassName="sm:col-span-2"
            {...register('line1')}
          />
          <TextField label="Area / locality" error={errors.line2?.message} {...register('line2')} />
          <TextField label="Landmark" error={errors.landmark?.message} {...register('landmark')} />
          <TextField label="City" required error={errors.city?.message} {...register('city')} />
          <CheckboxField label="Set as default address" className="self-end pb-3" {...register('isDefault')} />
          <div className="flex justify-end gap-3 sm:col-span-2">
            <Button variant="ghost" onClick={() => setIsAdding(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="dark" isLoading={status === 'loading'}>
              Save address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default function ProfilePage() {
  useDocumentTitle('My account')
  const handleLogout = useLogout()
  const user = useAppSelector(selectCurrentUser)
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab: TabId = isTab(tabParam) ? tabParam : 'profile'

  useEffect(() => {
    if (tabParam !== null && !isTab(tabParam)) setSearchParams({}, { replace: true })
  }, [tabParam, setSearchParams])

  if (!user) return null

  return (
    <>
      <PageHeader eyebrow="My account" title={`Hello, ${user.name.split(' ')[0]}`} description="Manage your details, addresses, orders and favourites." image={photo('cupBurlap', 1600)} />
      <div className="container-luxe grid gap-8 py-12 md:py-16 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Account sections" className="lg:sticky lg:top-28 lg:self-start">
          <ul role="tablist" className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {TABS.map(({ id, label, icon: Icon }) => (
              <li key={id} className="shrink-0">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === id}
                  onClick={() => setSearchParams({ tab: id })}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium transition',
                    activeTab === id ? 'bg-espresso-900 text-cream-50 shadow-soft' : 'text-espresso-700 hover:bg-beige-100',
                  )}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                </button>
              </li>
            ))}
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
              </button>
            </li>
          </ul>
        </nav>
        <section role="tabpanel" aria-label={TABS.find((tab) => tab.id === activeTab)?.label}>
          {activeTab === 'profile' && <ProfileForm key={user.id} user={user} />}
          {activeTab === 'addresses' && <AddressBook user={user} />}
          {activeTab === 'orders' && <OrderHistory />}
          {activeTab === 'wishlist' && <WishlistContent />}
        </section>
      </div>
    </>
  )
}
