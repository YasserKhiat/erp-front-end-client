import api from './client'

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName?: string
  lastName?: string
}

export interface AuthResponse {
  success: boolean
  data: {
    user: {
      id: string
      email: string
      fullName: string
      role: string
    }
    accessToken: string
  }
  message?: string
}

export interface ErrorResponse {
  success: false
  error: string
  message: string
}

export async function login(credentials: LoginRequest) {
  const response = await api.post<AuthResponse | ErrorResponse>('/auth/login', credentials)
  return response.data
}

export async function register(data: RegisterRequest) {
  const response = await api.post<AuthResponse | ErrorResponse>('/auth/register', data)
  return response.data
}

export async function getHealth() {
  const response = await api.get('/health')
  return response.data
}
