import api from './client'

export interface Review {
  id: string
  clientId: string
  menuItemId: string
  rating: number
  comment?: string
  createdAt: string
  updatedAt: string
}

export interface CreateReviewRequest {
  menuItemId: string
  rating: number
  comment?: string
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

export async function getReviews(params?: {
  page?: number
  limit?: number
  menuItemId?: string
}) {
  const response = await api.get<ListResponse<Review>>('/reviews', { params })
  return response.data
}

export async function getMenuItemReviews(menuItemId: string, params?: {
  page?: number
  limit?: number
}) {
  const response = await api.get<ListResponse<Review>>(
    `/reviews/menu/${menuItemId}`,
    { params }
  )
  return response.data
}

export async function getMyReviews(params?: {
  page?: number
  limit?: number
}) {
  const response = await api.get<ListResponse<Review>>('/reviews/me', { params })
  return response.data
}

export async function createReview(data: CreateReviewRequest) {
  const response = await api.post('/reviews', data)
  return response.data
}

export async function updateReview(reviewId: string, data: Partial<CreateReviewRequest>) {
  const response = await api.patch(`/reviews/${reviewId}`, data)
  return response.data
}

export async function deleteReview(reviewId: string) {
  const response = await api.delete(`/reviews/${reviewId}`)
  return response.data
}
