import api from './client'

export interface MenuItem {
  id: string
  name: string
  description?: string
  price: number
  available: boolean
  category?: {
    id: string
    name: string
  }
  image?: string
  createdAt?: string
}

export interface Category {
  id: string
  name: string
  description?: string
  createdAt?: string
}

export interface ListResponse<T> {
  success: boolean
  data: T[]
  meta?: {
    page: number
    limit: number
    total: number
  }
}

export async function getMenuItems(params?: {
  page?: number
  limit?: number
  categoryId?: string
  search?: string
  availableOnly?: boolean
}) {
  const response = await api.get<ListResponse<MenuItem>>('/menu/items', { params })
  return response.data
}

export async function getMenu() {
  const response = await api.get('/menu')
  return response.data
}

export async function getCategories() {
  const response = await api.get<ListResponse<Category>>('/menu/categories')
  return response.data
}

export async function getMenuItemRecipe(itemId: string) {
  const response = await api.get(`/menu/items/${itemId}/recipe`)
  return response.data
}

export async function getFormulas() {
  const response = await api.get('/menu/formulas')
  return response.data
}
