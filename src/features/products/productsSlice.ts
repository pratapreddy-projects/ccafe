import { createSelector, createSlice, isPending, isRejected, type PayloadAction } from '@reduxjs/toolkit'
import { createAppAsyncThunk } from '@/app/createAppAsyncThunk'
import type { RootState } from '@/app/store'
import { productService } from '@/services/productService'
import type { AsyncStatus } from '@/types/common.types'
import type {
  Category,
  CategoryUpdate,
  CoffeeCategory,
  CoffeeProduct,
  ProductFilters,
  ProductInput,
} from '@/types/product.types'
import { getErrorMessage } from '@/utils/errors'
import { getEffectiveBasePrice } from '@/utils/pricing'

export interface ProductsState {
  items: CoffeeProduct[]
  status: AsyncStatus
  error: string | null
  categories: Category[]
  categoriesStatus: AsyncStatus
  detailStatus: AsyncStatus
  detailError: string | null
  mutationStatus: AsyncStatus
  filters: ProductFilters
}

export const DEFAULT_FILTERS: ProductFilters = {
  search: '',
  category: 'all',
  minPrice: null,
  maxPrice: null,
  sort: 'featured',
  temperature: 'all',
  onlyAvailable: false,
}

const initialState: ProductsState = {
  items: [],
  status: 'idle',
  error: null,
  categories: [],
  categoriesStatus: 'idle',
  detailStatus: 'idle',
  detailError: null,
  mutationStatus: 'idle',
  filters: DEFAULT_FILTERS,
}

export const fetchProducts = createAppAsyncThunk<CoffeeProduct[], void>(
  'products/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await productService.getProducts()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  { condition: (_, { getState }) => getState().products.status !== 'loading' },
)

export const fetchProductById = createAppAsyncThunk<CoffeeProduct, string>(
  'products/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await productService.getProductById(id)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchCategories = createAppAsyncThunk<Category[], void>(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      return await productService.getCategories()
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
  { condition: (_, { getState }) => getState().products.categoriesStatus !== 'loading' },
)

export const createProduct = createAppAsyncThunk<CoffeeProduct, ProductInput>(
  'products/create',
  async (input, { rejectWithValue }) => {
    try {
      return await productService.createProduct(input)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateProduct = createAppAsyncThunk<CoffeeProduct, { id: string; input: ProductInput }>(
  'products/update',
  async ({ id, input }, { rejectWithValue }) => {
    try {
      return await productService.updateProduct(id, input)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const deleteProduct = createAppAsyncThunk<string, string>(
  'products/delete',
  async (id, { rejectWithValue }) => {
    try {
      return await productService.deleteProduct(id)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const updateCategory = createAppAsyncThunk<Category, { id: CoffeeCategory; update: CategoryUpdate }>(
  'products/updateCategory',
  async ({ id, update }, { rejectWithValue }) => {
    try {
      return await productService.updateCategory(id, update)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

const upsert = (items: CoffeeProduct[], product: CoffeeProduct): void => {
  const index = items.findIndex((item) => item.id === product.id)
  if (index === -1) items.unshift(product)
  else items[index] = product
}

const mutationThunks = [createProduct, updateProduct, deleteProduct, updateCategory] as const

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<ProductFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
    },
    resetFilters: (state) => {
      state.filters = DEFAULT_FILTERS
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items = action.payload
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload ?? 'Could not load the menu.'
      })
      .addCase(fetchProductById.pending, (state) => {
        state.detailStatus = 'loading'
        state.detailError = null
      })
      .addCase(fetchProductById.fulfilled, (state, action) => {
        state.detailStatus = 'succeeded'
        upsert(state.items, action.payload)
      })
      .addCase(fetchProductById.rejected, (state, action) => {
        state.detailStatus = 'failed'
        state.detailError = action.payload ?? 'Could not load this coffee.'
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categoriesStatus = 'loading'
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.categoriesStatus = 'succeeded'
        state.categories = action.payload
      })
      .addCase(fetchCategories.rejected, (state) => {
        state.categoriesStatus = 'failed'
      })
      .addCase(createProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        upsert(state.items, action.payload)
      })
      .addCase(updateProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        upsert(state.items, action.payload)
      })
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        state.items = state.items.filter((item) => item.id !== action.payload)
      })
      .addCase(updateCategory.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded'
        const index = state.categories.findIndex((category) => category.id === action.payload.id)
        if (index !== -1) state.categories[index] = action.payload
      })
      .addMatcher(isPending(...mutationThunks), (state) => {
        state.mutationStatus = 'loading'
      })
      .addMatcher(isRejected(...mutationThunks), (state) => {
        state.mutationStatus = 'failed'
      })
  },
})

export const { setFilters, resetFilters } = productsSlice.actions
export default productsSlice.reducer

export const selectAllProducts = (state: RootState) => state.products.items
export const selectProductsStatus = (state: RootState) => state.products.status
export const selectProductsError = (state: RootState) => state.products.error
export const selectProductDetailStatus = (state: RootState) => state.products.detailStatus
export const selectProductDetailError = (state: RootState) => state.products.detailError
export const selectProductMutationStatus = (state: RootState) => state.products.mutationStatus
export const selectFilters = (state: RootState) => state.products.filters
export const selectCategories = (state: RootState) => state.products.categories
export const selectCategoriesStatus = (state: RootState) => state.products.categoriesStatus

export const selectProductById = (state: RootState, productId: string | undefined): CoffeeProduct | undefined =>
  productId ? state.products.items.find((product) => product.id === productId) : undefined

export const selectActiveCategories = createSelector([selectCategories], (categories) =>
  categories.filter((category) => category.isActive),
)

/** Products whose category is currently enabled — the storefront never shows hidden categories. */
export const selectVisibleProducts = createSelector([selectAllProducts, selectCategories], (products, categories) => {
  if (categories.length === 0) return products
  const hidden = new Set(categories.filter((category) => !category.isActive).map((category) => category.id))
  return hidden.size === 0 ? products : products.filter((product) => !hidden.has(product.category))
})

export const selectCategoryCounts = createSelector([selectAllProducts], (products) =>
  products.reduce<Partial<Record<CoffeeCategory, number>>>((counts, product) => {
    counts[product.category] = (counts[product.category] ?? 0) + 1
    return counts
  }, {}),
)

export const selectPriceBounds = createSelector([selectVisibleProducts], (products) => {
  if (products.length === 0) return { min: 0, max: 0 }
  const prices = products.map(getEffectiveBasePrice)
  return { min: Math.min(...prices), max: Math.max(...prices) }
})

export const selectFilteredProducts = createSelector([selectVisibleProducts, selectFilters], (products, filters) => {
  const search = filters.search.trim().toLowerCase()
  const filtered = products.filter((product) => {
    const price = getEffectiveBasePrice(product)
    if (filters.category !== 'all' && product.category !== filters.category) return false
    if (filters.minPrice !== null && price < filters.minPrice) return false
    if (filters.maxPrice !== null && price > filters.maxPrice) return false
    if (filters.temperature !== 'all' && !product.temperatures.includes(filters.temperature)) return false
    if (filters.onlyAvailable && !product.isAvailable) return false
    if (!search) return true
    return [product.name, product.description, product.category, ...product.tags].some((field) =>
      field.toLowerCase().includes(search),
    )
  })

  const sorted = [...filtered]
  switch (filters.sort) {
    case 'price-asc':
      return sorted.sort((a, b) => getEffectiveBasePrice(a) - getEffectiveBasePrice(b))
    case 'price-desc':
      return sorted.sort((a, b) => getEffectiveBasePrice(b) - getEffectiveBasePrice(a))
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'newest':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case 'featured':
      return sorted.sort(
        (a, b) =>
          Number(b.isAvailable) - Number(a.isAvailable) ||
          Number(b.isFeatured) + Number(b.isBestSeller) - (Number(a.isFeatured) + Number(a.isBestSeller)) ||
          b.rating - a.rating,
      )
  }
})

export const selectFeaturedProducts = createSelector([selectVisibleProducts], (products) =>
  products.filter((product) => product.isFeatured && product.isAvailable).slice(0, 8),
)

export const selectBestSellers = createSelector([selectVisibleProducts], (products) =>
  products
    .filter((product) => product.isBestSeller && product.isAvailable)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, 8),
)

export const selectRelatedProducts = createSelector(
  [selectVisibleProducts, (_: RootState, product: CoffeeProduct | undefined) => product],
  (products, product) =>
    product
      ? products.filter((candidate) => candidate.category === product.category && candidate.id !== product.id).slice(0, 4)
      : [],
)

export const selectHasActiveFilters = createSelector(
  [selectFilters],
  (filters) =>
    filters.search.trim() !== '' ||
    filters.category !== DEFAULT_FILTERS.category ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.temperature !== DEFAULT_FILTERS.temperature ||
    filters.onlyAvailable !== DEFAULT_FILTERS.onlyAvailable,
)
