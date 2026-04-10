import api from './client'

export type ReservationStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED'

export interface Reservation {
  id: string
  clientId: string
  tableId: string
  guestCount: number
  startAt: string
  endAt: string
  status: ReservationStatus
  notes?: string
  createdAt: string
  updatedAt: string
}

export interface CreateReservationRequest {
  tableId: string
  guestCount: number
  startAt: string
  endAt: string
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

export interface AvailabilityResponse {
  available: boolean
  tables: Array<{
    id: string
    number: number
    capacity: number
  }>
}

export async function getReservations(params?: {
  page?: number
  limit?: number
  status?: ReservationStatus
}) {
  const response = await api.get<ListResponse<Reservation>>('/reservations', { params })
  return response.data
}

export async function getReservationById(reservationId: string) {
  const response = await api.get(`/reservations/${reservationId}`)
  return response.data
}

export async function createReservation(data: CreateReservationRequest) {
  const response = await api.post('/reservations', data)
  return response.data
}

export async function updateReservation(
  reservationId: string,
  data: Partial<CreateReservationRequest>
) {
  const response = await api.patch(`/reservations/${reservationId}`, data)
  return response.data
}

export async function cancelReservation(reservationId: string) {
  const response = await api.patch(`/reservations/${reservationId}`, {
    status: 'CANCELLED',
  })
  return response.data
}

export async function checkAvailability(params: {
  startAt: string
  endAt: string
  guestCount: number
  tableId?: string
}) {
  const response = await api.get<AvailabilityResponse>('/reservations/availability', { params })
  return response.data
}
