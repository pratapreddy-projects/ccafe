import { zodResolver } from '@hookform/resolvers/zod'
import { useForm, useWatch } from 'react-hook-form'
import { Button } from '@/components/common/Button'
import { CheckboxField, SelectField, TextAreaField, TextField } from '@/components/common/FormField'
import { SmartImage } from '@/components/common/SmartImage'
import { TOPPING_OPTIONS } from '@/constants/pricing'
import { productFormSchema, toProductFormValues, type ProductFormValues } from '@/features/products/productFormSchema'
import type { Category, CoffeeProduct } from '@/types/product.types'
import { COFFEE_SIZES } from '@/types/product.types'
import { titleCase } from '@/utils/format'

interface ProductFormProps {
  product?: CoffeeProduct
  categories: Category[]
  isSubmitting: boolean
  onSubmit: (values: ProductFormValues) => void
  onCancel: () => void
}

export function ProductForm({ product, categories, isSubmitting, onSubmit, onCancel }: ProductFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ProductFormValues>({ resolver: zodResolver(productFormSchema), defaultValues: toProductFormValues(product) })
  const image = useWatch({ control, name: 'image' })

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <div className="grid gap-5 md:grid-cols-[1fr_180px]">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Name" required error={errors.name?.message} containerClassName="sm:col-span-2" {...register('name')} />
          <SelectField
            label="Category"
            required
            options={categories.map((category) => ({ value: category.id, label: category.name }))}
            error={errors.category?.message}
            {...register('category')}
          />
          <TextField label="Image URL" type="url" required error={errors.image?.message} {...register('image')} />
        </div>
        {image ? (
          <SmartImage key={image} src={image} alt="Preview" wrapperClassName="aspect-square rounded-2xl" sizes="180px" />
        ) : (
          <div className="grid aspect-square place-items-center rounded-2xl bg-beige-100 text-xs text-espresso-400">Image preview</div>
        )}
      </div>
      <TextField label="Short description" required error={errors.description?.message} {...register('description')} />
      <TextAreaField label="Long description" rows={3} error={errors.longDescription?.message} {...register('longDescription')} />

      <fieldset className="grid gap-5 sm:grid-cols-4">
        <legend className="mb-3 text-sm font-semibold">Pricing (₹)</legend>
        <TextField label="Base price" inputMode="decimal" required error={errors.price?.message} {...register('price')} />
        <TextField label="Discount price" inputMode="decimal" hint="Optional" error={errors.discountPrice?.message} {...register('discountPrice')} />
        <TextField label="+ Medium" inputMode="decimal" error={errors.mediumDelta?.message} {...register('mediumDelta')} />
        <TextField label="+ Large" inputMode="decimal" error={errors.largeDelta?.message} {...register('largeDelta')} />
      </fieldset>

      <div className="grid gap-6 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Sizes</legend>
          <div className="flex flex-wrap gap-4">
            {COFFEE_SIZES.map((size) => (
              <CheckboxField key={size} label={titleCase(size)} value={size} {...register('sizes')} />
            ))}
          </div>
          {errors.sizes && <p className="mt-2 text-xs text-red-600">{errors.sizes.message}</p>}
        </fieldset>
        <fieldset>
          <legend className="mb-3 text-sm font-semibold">Serving temperature</legend>
          <div className="flex flex-wrap gap-4">
            <CheckboxField label="Hot" value="hot" {...register('temperatures')} />
            <CheckboxField label="Cold / iced" value="cold" {...register('temperatures')} />
          </div>
        </fieldset>
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Customisation options</legend>
        <div className="flex flex-wrap gap-6">
          <CheckboxField label="Milk choice" {...register('milk')} />
          <CheckboxField label="Sugar level" {...register('sugar')} />
          <CheckboxField label="Extra espresso shot" {...register('extraShot')} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {TOPPING_OPTIONS.map((topping) => (
            <CheckboxField key={topping.id} label={topping.label} value={topping.id} {...register('toppings')} />
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-3">
        <TextField label="Tags" hint="Comma separated" error={errors.tags?.message} {...register('tags')} />
        <TextField label="Origin" error={errors.origin?.message} {...register('origin')} />
        <SelectField
          label="Roast"
          options={[
            { value: '', label: 'Not specified' },
            { value: 'light', label: 'Light' },
            { value: 'medium', label: 'Medium' },
            { value: 'medium-dark', label: 'Medium-dark' },
            { value: 'dark', label: 'Dark' },
          ]}
          {...register('roast')}
        />
      </div>

      <fieldset>
        <legend className="mb-3 text-sm font-semibold">Visibility</legend>
        <div className="flex flex-wrap gap-6">
          <CheckboxField label="Available to order" {...register('isAvailable')} />
          <CheckboxField label="Featured on homepage" {...register('isFeatured')} />
          <CheckboxField label="Mark as bestseller" {...register('isBestSeller')} />
        </div>
      </fieldset>

      <div className="sticky bottom-0 -mx-6 -mb-6 flex justify-end gap-3 border-t border-beige-200 bg-cream-50/95 px-6 py-4 backdrop-blur">
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" variant="dark" isLoading={isSubmitting}>
          {product ? 'Save changes' : 'Create product'}
        </Button>
      </div>
    </form>
  )
}
