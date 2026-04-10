import api from './client'

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
export type PaymentMethod = 'CARD' | 'CASH' | 'CHECK' | 'TRANSFER'

export interface Payment {
  id: string
  orderId: string
  amount: number
  method: PaymentMethod
  status: PaymentStatus
  transactionRef?: string
  createdAt: string
  updatedAt: string
}

export interface CreatePaymentRequest {
  orderId: string
  amount: number
  method: PaymentMethod
  transactionRef?: string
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

export async function getPayments(params?: {
  page?: number
  limit?: number
  status?: PaymentStatus
}) {
  const response = await api.get<ListResponse<Payment>>('/payments', { params })
  return response.data
}

export async function getPaymentById(paymentId: string) {
  const response = await api.get(`/payments/${paymentId}`)
  return response.data
}

export async function createPayment(data: CreatePaymentRequest) {
  const response = await api.post('/payments', data)
  return response.data
}

export async function refundPayment(paymentId: string) {
  const response = await api.post(`/payments/${paymentId}/refund`)
  return response.data
}
