import api from './client'

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'PREPARING' | 'READY' | 'PICKED_UP' | 'DELIVERED' | 'CANCELLED'
export type OrderType = 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY'

export interface OrderItem {
  id: string
  menuItemId: string
  quantity: number
  price: number
}

export interface Order {
  id: string
  clientId: string
  orderType: OrderType
  status: OrderStatus
  totalAmount: number
  items: OrderItem[]
  tableId?: string
  deliveryAddress?: string
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateOrderRequest {
  orderType: OrderType
  items: Array<{
    menuItemId: string
    quantity: number
  }>
  tableId?: string
  deliveryAddress?: string
  notes?: string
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

export async function getOrders(params?: {
  page?: number
  limit?: number
  status?: OrderStatus
}) {
  const response = await api.get<ListResponse<Order>>('/orders', { params })
  return response.data
}

export async function getOrderById(orderId: string) {
  const response = await api.get(`/orders/${orderId}`)
  return response.data
}

export async function createOrder(data: CreateOrderRequest) {
  const response = await api.post('/orders', data)
  return response.data
}

export async function updateOrderStatus(orderId: string, status: OrderStatus) {
  const response = await api.patch(`/orders/${orderId}`, { status })
  return response.data
}
