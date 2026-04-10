import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/authStore'

// En développement, utiliser le proxy Vite; en production, l'URL réelle
export const API_BASE_URL = import.meta.env.DEV ? '/api' : 'http://localhost:3000'

const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  validateStatus: () => true,
  withCredentials: true,
  timeout: 10000,
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    if (response.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/auth?mode=login'
    }
    return response
  },
  (error: AxiosError) => {
    if (error.message === 'Network Error' && !error.response) {
      console.error('Network Error - Backend unavailable at', API_BASE_URL)
      console.error('Make sure the backend is running on http://localhost:3000')
    } else if (error.response?.status === 0) {
      console.error('CORS Error - Backend CORS not configured properly')
    }
    console.error('API Error:', error.message)
    return Promise.reject(error)
  }
)

export default api
