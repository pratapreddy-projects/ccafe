import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable } from '@/components/admin/DataTable'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { CheckboxField, SelectField, TextField } from '@/components/common/FormField'
import { Modal } from '@/components/common/Modal'
import { couponFormSchema, toCouponFormValues, toCouponInput, type CouponFormValues } from '@/features/admin/adminSchemas'
import {
  createCoupon,
  deleteCoupon,
  fetchCoupons,
  selectAdminCoupons,
  selectAdminCouponsStatus,
  selectAdminMutationStatus,
  updateCoupon,
} from '@/features/admin/adminSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import type { Coupon } from '@/types/cart.types'
import { formatCurrency, formatDate } from '@/utils/format'

function CouponForm({ coupon, onDone }: { coupon?: Coupon; onDone: () => void }) {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const mutationStatus = useAppSelector(selectAdminMutationStatus)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CouponFormValues>({ resolver: zodResolver(couponFormSchema), defaultValues: toCouponFormValues(coupon) })
  const type = useWatch({ control, name: 'type' })

  const onSubmit = async (values: CouponFormValues) => {
    const input = toCouponInput(values)
    const result = coupon ? await dispatch(updateCoupon({ id: coupon.id, input })) : await dispatch(createCoupon(input))
    if (createCoupon.fulfilled.match(result) || updateCoupon.fulfilled.match(result)) {
      toast.success(coupon ? 'Coupon updated' : 'Coupon created', result.payload.code)
      onDone()
    } else {
      toast.error('Could not save coupon', typeof result.payload === 'string' ? result.payload : undefined)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5 sm:grid-cols-2">
      <TextField label="Code" required className="uppercase" error={errors.code?.message} {...register('code')} />
      <SelectField
        label="Discount type"
        options={[
          { value: 'percentage', label: 'Percentage (%)' },
          { value: 'flat', label: 'Flat amount (₹)' },
        ]}
        {...register('type')}
      />
      <TextField label="Description" required error={errors.description?.message} containerClassName="sm:col-span-2" {...register('description')} />
      <TextField label={type === 'percentage' ? 'Discount (%)' : 'Discount (₹)'} inputMode="decimal" required error={errors.value?.message} {...register('value')} />
      <TextField label="Minimum order (₹)" inputMode="decimal" required error={errors.minOrderValue?.message} {...register('minOrderValue')} />
      <TextField label="Maximum discount (₹)" inputMode="decimal" hint="Optional cap" error={errors.maxDiscount?.message} {...register('maxDiscount')} />
      <TextField label="Usage limit" inputMode="numeric" hint="Leave empty for unlimited" error={errors.usageLimit?.message} {...register('usageLimit')} />
      <TextField label="Expires on" type="date" required error={errors.expiresAt?.message} {...register('expiresAt')} />
      <CheckboxField label="Active" className="self-end pb-3" {...register('isActive')} />
      <div className="flex justify-end gap-3 sm:col-span-2">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" variant="dark" isLoading={mutationStatus === 'loading'}>
          {coupon ? 'Save changes' : 'Create coupon'}
        </Button>
      </div>
    </form>
  )
}

type EditorState = { mode: 'create' } | { mode: 'edit'; coupon: Coupon } | null

export default function AdminCouponsPage() {
  useDocumentTitle('Admin · Coupons')
  const dispatch = useAppDispatch()
  const toast = useToast()
  const coupons = useAppSelector(selectAdminCoupons)
  const status = useAppSelector(selectAdminCouponsStatus)
  const mutationStatus = useAppSelector(selectAdminMutationStatus)
  const [editor, setEditor] = useState<EditorState>(null)
  const [deleting, setDeleting] = useState<Coupon | null>(null)

  useEffect(() => {
    void dispatch(fetchCoupons())
  }, [dispatch])

  const toggleActive = async (coupon: Coupon) => {
    const { id: _id, usedCount: _usedCount, ...input } = coupon
    const result = await dispatch(updateCoupon({ id: coupon.id, input: { ...input, isActive: !coupon.isActive } }))
    if (updateCoupon.fulfilled.match(result)) toast.success(`${coupon.code} ${result.payload.isActive ? 'activated' : 'paused'}`)
    else toast.error('Update failed', result.payload)
  }

  const handleDelete = async () => {
    if (!deleting) return
    const result = await dispatch(deleteCoupon(deleting.id))
    if (deleteCoupon.fulfilled.match(result)) toast.success('Coupon deleted', deleting.code)
    else toast.error('Could not delete coupon', result.payload)
    setDeleting(null)
  }

  const isExpired = (coupon: Coupon) => new Date(coupon.expiresAt).getTime() < Date.now()

  return (
    <>
      <AdminPageHeader
        title="Coupons"
        description="Create and manage promotional codes."
        actions={
          <Button variant="dark" onClick={() => setEditor({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
            New coupon
          </Button>
        }
      />
      <DataTable<Coupon>
        caption="Coupons"
        rows={coupons}
        isLoading={status === 'loading'}
        getRowKey={(coupon) => coupon.id}
        emptyMessage="No coupons yet."
        columns={[
          {
            key: 'code',
            header: 'Code',
            render: (coupon) => (
              <div>
                <p className="font-mono font-bold tracking-wider">{coupon.code}</p>
                <p className="max-w-56 truncate text-xs text-espresso-400">{coupon.description}</p>
              </div>
            ),
          },
          {
            key: 'value',
            header: 'Discount',
            render: (coupon) => (coupon.type === 'percentage' ? `${coupon.value}%${coupon.maxDiscount ? ` (max ${formatCurrency(coupon.maxDiscount)})` : ''}` : formatCurrency(coupon.value)),
          },
          { key: 'min', header: 'Min. order', render: (coupon) => formatCurrency(coupon.minOrderValue) },
          { key: 'usage', header: 'Used', render: (coupon) => `${coupon.usedCount}${coupon.usageLimit ? ` / ${coupon.usageLimit}` : ''}` },
          { key: 'expires', header: 'Expires', render: (coupon) => formatDate(coupon.expiresAt) },
          {
            key: 'status',
            header: 'Status',
            render: (coupon) =>
              isExpired(coupon) ? <Badge tone="red">Expired</Badge> : <Badge tone={coupon.isActive ? 'green' : 'neutral'}>{coupon.isActive ? 'Active' : 'Paused'}</Badge>,
          },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (coupon) => (
              <div className="flex items-center justify-end gap-1">
                <Button size="sm" variant="ghost" onClick={() => void toggleActive(coupon)}>
                  {coupon.isActive ? 'Pause' : 'Activate'}
                </Button>
                <button
                  type="button"
                  onClick={() => setEditor({ mode: 'edit', coupon })}
                  aria-label={`Edit ${coupon.code}`}
                  className="grid h-9 w-9 place-items-center rounded-full text-espresso-600 transition hover:bg-beige-100"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(coupon)}
                  aria-label={`Delete ${coupon.code}`}
                  className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
      <Modal isOpen={editor !== null} onClose={() => setEditor(null)} title={editor?.mode === 'edit' ? `Edit ${editor.coupon.code}` : 'Create a coupon'} size="lg">
        {editor && (
          <CouponForm key={editor.mode === 'edit' ? editor.coupon.id : 'new'} coupon={editor.mode === 'edit' ? editor.coupon : undefined} onDone={() => setEditor(null)} />
        )}
      </Modal>
      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete coupon?"
        message={`Customers will no longer be able to use ${deleting?.code ?? 'this code'}.`}
        confirmLabel="Delete"
        isLoading={mutationStatus === 'loading'}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </>
  )
}
