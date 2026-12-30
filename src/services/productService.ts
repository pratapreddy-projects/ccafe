import { env } from '@/config/env'
import type { ApiResponse } from '@/types/common.types'
import type { Category, CategoryUpdate, CoffeeCategory, CoffeeProduct, ProductInput } from '@/types/product.types'
import { AppError } from '@/utils/errors'
import { generateId } from '@/utils/id'
import { api, unwrap } from './api'
import { mockDelay, readDb, writeDb } from './mock/mockDb'
import { requireAdmin } from './mock/mockSession'

const mockProducts = {
  async list(): Promise<CoffeeProduct[]> {
    await mockDelay(400)
    return readDb((db) => db.products)
  },
  async get(id: string): Promise<CoffeeProduct> {
    await mockDelay(250)
    const product = readDb((db) => db.products.find((candidate) => candidate.id === id))
    if (!product) throw new AppError('This coffee could not be found.', 404)
    return product
  },
  async create(input: ProductInput): Promise<CoffeeProduct> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const product: CoffeeProduct = { ...input, id: generateId('prd'), rating: 0, reviewCount: 0, createdAt: new Date().toISOString() }
      db.products.unshift(product)
      return product
    })
  },
  async update(id: string, input: ProductInput): Promise<CoffeeProduct> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const index = db.products.findIndex((candidate) => candidate.id === id)
      const existing = db.products[index]
      if (!existing) throw new AppError('Product not found.', 404)
      const updated: CoffeeProduct = { ...existing, ...input }
      db.products[index] = updated
      return updated
    })
  },
  async remove(id: string): Promise<string> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      if (!db.products.some((candidate) => candidate.id === id)) throw new AppError('Product not found.', 404)
      db.products = db.products.filter((candidate) => candidate.id !== id)
      return id
    })
  },
  async categories(): Promise<Category[]> {
    await mockDelay(250)
    return readDb((db) => db.categories)
  },
  async updateCategory(id: CoffeeCategory, update: CategoryUpdate): Promise<Category> {
    await mockDelay()
    requireAdmin()
    return writeDb((db) => {
      const category = db.categories.find((candidate) => candidate.id === id)
      if (!category) throw new AppError('Category not found.', 404)
      Object.assign(category, update)
      return category
    })
  },
}

export const productService = {
  getProducts(): Promise<CoffeeProduct[]> {
    if (env.isMockApi) return mockProducts.list()
    return api.get<ApiResponse<CoffeeProduct[]>>('/products').then(unwrap)
  },
  getProductById(id: string): Promise<CoffeeProduct> {
    if (env.isMockApi) return mockProducts.get(id)
    return api.get<ApiResponse<CoffeeProduct>>(`/products/${encodeURIComponent(id)}`).then(unwrap)
  },
  createProduct(input: ProductInput): Promise<CoffeeProduct> {
    if (env.isMockApi) return mockProducts.create(input)
    return api.post<ApiResponse<CoffeeProduct>>('/admin/products', input).then(unwrap)
  },
  updateProduct(id: string, input: ProductInput): Promise<CoffeeProduct> {
    if (env.isMockApi) return mockProducts.update(id, input)
    return api.put<ApiResponse<CoffeeProduct>>(`/admin/products/${encodeURIComponent(id)}`, input).then(unwrap)
  },
  async deleteProduct(id: string): Promise<string> {
    if (env.isMockApi) return mockProducts.remove(id)
    await api.delete(`/admin/products/${encodeURIComponent(id)}`)
    return id
  },
  getCategories(): Promise<Category[]> {
    if (env.isMockApi) return mockProducts.categories()
    return api.get<ApiResponse<Category[]>>('/categories').then(unwrap)
  },
  updateCategory(id: CoffeeCategory, update: CategoryUpdate): Promise<Category> {
    if (env.isMockApi) return mockProducts.updateCategory(id, update)
    return api.patch<ApiResponse<Category>>(`/admin/categories/${id}`, update).then(unwrap)
  },
}
