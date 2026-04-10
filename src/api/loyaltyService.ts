import api from './client'

export interface LoyaltyAccount {
  id: string
  clientId: string
  points: number
  totalSpent: number
  tier?: string
  createdAt: string
  updatedAt: string
}

export interface LoyaltyTransaction {
  id: string
  accountId: string
  type: 'EARNED' | 'REDEEMED' | 'ADJUSTED'
  points: number
  reason?: string
  createdAt: string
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

export async function getLoyaltyAccount() {
  const response = await api.get<{ success: boolean; data: LoyaltyAccount }>('/loyalty/me')
  return response.data
}

export async function getLoyaltyTransactions(params?: {
  page?: number
  limit?: number
}) {
  const response = await api.get<ListResponse<LoyaltyTransaction>>(
    '/loyalty/transactions',
    { params }
  )
  return response.data
}

export async function redeemPoints(points: number) {
  const response = await api.post('/loyalty/redeem', { points })
  return response.data
}

export async function adjustPoints(points: number, reason?: string) {
  const response = await api.post('/loyalty/adjust', { points, reason })
  return response.data
}
