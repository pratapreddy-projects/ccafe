import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { AdminPageHeader } from '@/components/admin/AdminPageHeader'
import { DataTable } from '@/components/admin/DataTable'
import { ProductForm } from '@/components/admin/ProductForm'
import { Badge } from '@/components/common/Badge'
import { Button } from '@/components/common/Button'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Modal } from '@/components/common/Modal'
import type { ProductFormValues } from '@/features/products/productFormSchema'
import { toProductInput } from '@/features/products/productFormSchema'
import {
  createProduct,
  deleteProduct,
  selectAllProducts,
  selectCategories,
  selectProductMutationStatus,
  selectProductsStatus,
  updateProduct,
} from '@/features/products/productsSlice'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useToast } from '@/hooks/useToast'
import type { CoffeeCategory, CoffeeProduct } from '@/types/product.types'
import { formatCurrency, titleCase } from '@/utils/format'
import { getEffectiveBasePrice } from '@/utils/pricing'
import { inputClasses } from '@/utils/styles'

type EditorState = { mode: 'create' } | { mode: 'edit'; product: CoffeeProduct } | null

export default function AdminProductsPage() {
  useDocumentTitle('Admin · Products')
  const dispatch = useAppDispatch()
  const toast = useToast()
  const products = useAppSelector(selectAllProducts)
  const categories = useAppSelector(selectCategories)
  const status = useAppSelector(selectProductsStatus)
  const mutationStatus = useAppSelector(selectProductMutationStatus)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<CoffeeCategory | 'all'>('all')
  const [editor, setEditor] = useState<EditorState>(null)
  const [deleting, setDeleting] = useState<CoffeeProduct | null>(null)

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase()
    return products.filter(
      (product) => (category === 'all' || product.category === category) && (!search || product.name.toLowerCase().includes(search)),
    )
  }, [products, query, category])

  const handleSave = async (values: ProductFormValues) => {
    if (!editor) return
    const existing = editor.mode === 'edit' ? editor.product : undefined
    const input = toProductInput(values, existing)
    const result = existing ? await dispatch(updateProduct({ id: existing.id, input })) : await dispatch(createProduct(input))
    if (createProduct.fulfilled.match(result) || updateProduct.fulfilled.match(result)) {
      toast.success(existing ? 'Product updated' : 'Product created', result.payload.name)
      setEditor(null)
    } else {
      toast.error('Could not save product', typeof result.payload === 'string' ? result.payload : undefined)
    }
  }

  const handleDelete = async () => {
    if (!deleting) return
    const result = await dispatch(deleteProduct(deleting.id))
    if (deleteProduct.fulfilled.match(result)) toast.success('Product deleted', deleting.name)
    else toast.error('Could not delete product', result.payload)
    setDeleting(null)
  }

  return (
    <>
      <AdminPageHeader
        title="Products"
        description={`${products.length} products across ${categories.length} categories`}
        actions={
          <Button variant="dark" onClick={() => setEditor({ mode: 'create' })} leftIcon={<Plus className="h-4 w-4" />}>
            Add product
          </Button>
        }
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-espresso-400" aria-hidden="true" />
          <label htmlFor="product-search" className="sr-only">
            Search products
          </label>
          <input
            id="product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products"
            className={inputClasses(false, 'py-2.5 pl-10')}
          />
        </div>
        <label htmlFor="product-category" className="sr-only">
          Filter by category
        </label>
        <select
          id="product-category"
          value={category}
          onChange={(event) => {
            const next = categories.find((candidate) => candidate.id === event.target.value)
            setCategory(next ? next.id : 'all')
          }}
          className={inputClasses(false, 'py-2.5 sm:w-56')}
        >
          <option value="all">All categories</option>
          {categories.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>

      <DataTable<CoffeeProduct>
        caption="Products"
        rows={filtered}
        isLoading={status === 'loading'}
        getRowKey={(product) => product.id}
        emptyMessage="No products match your search."
        columns={[
          {
            key: 'product',
            header: 'Product',
            render: (product) => (
              <div className="flex items-center gap-3">
                <img src={product.image} alt="" loading="lazy" className="h-12 w-12 rounded-xl object-cover" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{product.name}</p>
                  <p className="text-xs text-espresso-400">★ {product.rating.toFixed(1)} · {product.reviewCount} reviews</p>
                </div>
              </div>
            ),
          },
          { key: 'category', header: 'Category', render: (product) => titleCase(product.category) },
          {
            key: 'price',
            header: 'Price',
            render: (product) => (
              <div>
                <p className="font-semibold">{formatCurrency(getEffectiveBasePrice(product))}</p>
                {product.discountPrice !== undefined && <p className="text-xs text-espresso-400 line-through">{formatCurrency(product.price)}</p>}
              </div>
            ),
          },
          {
            key: 'flags',
            header: 'Status',
            render: (product) => (
              <div className="flex flex-wrap gap-1">
                <Badge tone={product.isAvailable ? 'green' : 'red'}>{product.isAvailable ? 'Available' : 'Unavailable'}</Badge>
                {product.isFeatured && <Badge tone="gold">Featured</Badge>}
                {product.isBestSeller && <Badge tone="amber">Bestseller</Badge>}
              </div>
            ),
          },
          {
            key: 'actions',
            header: '',
            className: 'text-right',
            render: (product) => (
              <div className="flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => setEditor({ mode: 'edit', product })}
                  aria-label={`Edit ${product.name}`}
                  className="grid h-9 w-9 place-items-center rounded-full text-espresso-600 transition hover:bg-beige-100"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(product)}
                  aria-label={`Delete ${product.name}`}
                  className="grid h-9 w-9 place-items-center rounded-full text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
      />

      <Modal isOpen={editor !== null} onClose={() => setEditor(null)} title={editor?.mode === 'edit' ? `Edit ${editor.product.name}` : 'Add a new product'} size="xl">
        {editor && (
          <ProductForm
            key={editor.mode === 'edit' ? editor.product.id : 'new'}
            product={editor.mode === 'edit' ? editor.product : undefined}
            categories={categories}
            isSubmitting={mutationStatus === 'loading'}
            onSubmit={(values) => void handleSave(values)}
            onCancel={() => setEditor(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete product?"
        message={`"${deleting?.name ?? ''}" will be permanently removed from the menu.`}
        confirmLabel="Delete"
        isLoading={mutationStatus === 'loading'}
        onCancel={() => setDeleting(null)}
        onConfirm={() => void handleDelete()}
      />
    </>
  )
}
