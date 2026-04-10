import api from './client'

export interface ClientProfile {
  id: string
  email: string
  firstName: string
  lastName: string
  phone?: string
  address?: string
  city?: string
  zipCode?: string
  country?: string
  createdAt: string
  updatedAt: string
}

export interface UpdateProfileRequest {
  firstName?: string
  lastName?: string
  phone?: string
  address?: string
  city?: string
  zipCode?: string
  country?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  confirmPassword: string
}

export async function getProfile() {
  const response = await api.get<{ success: boolean; data: ClientProfile }>('/clients/me')
  return response.data
}

export async function updateProfile(data: UpdateProfileRequest) {
  const response = await api.patch('/clients/me', data)
  return response.data
}

export async function changePassword(data: ChangePasswordRequest) {
  const response = await api.post('/clients/me/change-password', data)
  return response.data
}
