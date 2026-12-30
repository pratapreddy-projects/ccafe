import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Pencil } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { CheckboxField, TextAreaField, TextField } from '@/components/common/FormField'
import { Modal } from '@/components/common/Modal'
import { SmartImage } from '@/components/common/SmartImage'
import { categoryFormSchema, toCategoryFormValues, toCategoryUpdate, type CategoryFormValues } from '@/features/admin/adminSchemas'
import { selectCategories, selectCategoryCounts, selectProductMutationStatus, updateCategory } from '@/features/products/productsSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import type { Category } from '@/types/product.types'
import { cn } from '@/utils/cn'

function CategoryForm({ category, onDone }: { category: Category; onDone: () => void }) {
  const dispatch = useAppDispatch()
  const toast = useToast()
  const mutationStatus = useAppSelector(selectProductMutationStatus)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CategoryFormValues>({ resolver: zodResolver(categoryFormSchema), defaultValues: toCategoryFormValues(category) })

  const onSubmit = async (values: CategoryFormValues) => {
    const result = await dispatch(updateCategory({ id: category.id, update: toCategoryUpdate(values) }))
    if (updateCategory.fulfilled.match(result)) {
      toast.success('Category updated', result.payload.name)
      onDone()
    } else toast.error('Could not update category', result.payload)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <TextField label="Name" required error={errors.name?.message} {...register('name')} />
      <TextAreaField label="Description" required error={errors.description?.message} {...register('description')} />
      <TextField label="Image URL" type="url" required error={errors.image?.message} {...register('image')} />
      <CheckboxField label="Visible on storefront" description="Hidden categories and their products are removed from the menu." {...register('isActive')} />
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" variant="dark" isLoading={mutationStatus === 'loading'}>
          Save
        </Button>
      </div>
    </form>
  )
}

export default function AdminCategoriesPage() {
  useDocumentTitle('Admin · Categories')
  const dispatch = useAppDispatch()
  const toast = useToast()
  const categories = useAppSelector(selectCategories)
  const counts = useAppSelector(selectCategoryCounts)
  const [editing, setEditing] = useState<Category | null>(null)

  const toggleVisibility = async (category: Category) => {
    const result = await dispatch(updateCategory({ id: category.id, update: { ...toCategoryFormValues(category), isActive: !category.isActive } }))
    if (updateCategory.fulfilled.match(result)) {
      toast.success(`${category.name} ${result.payload.isActive ? 'is now visible' : 'hidden from menu'}`)
    } else toast.error('Update failed', result.payload)
  }

  return (
    <>
      <AdminPageHeader title="Categories" description="Control how the menu is organised on the storefront." />
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id} className={cn('card-luxe overflow-hidden', !category.isActive && 'opacity-60')}>
            <SmartImage src={category.image} alt="" wrapperClassName="aspect-video" sizes="(min-width: 1280px) 30vw, 50vw" />
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">{category.name}</h2>
                  <p className="text-xs text-espresso-400">{counts[category.id] ?? 0} products</p>
                </div>
                <Badge tone={category.isActive ? 'green' : 'neutral'}>{category.isActive ? 'Visible' : 'Hidden'}</Badge>
              </div>
              <p className="mt-3 line-clamp-2 text-sm text-espresso-500">{category.description}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(category)} leftIcon={<Pencil className="h-4 w-4" />}>
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => void toggleVisibility(category)}
                  leftIcon={category.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                >
                  {category.isActive ? 'Hide' : 'Show'}
                </Button>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <Modal isOpen={editing !== null} onClose={() => setEditing(null)} title={`Edit ${editing?.name ?? 'category'}`}>
        {editing && <CategoryForm key={editing.id} category={editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  )
}
