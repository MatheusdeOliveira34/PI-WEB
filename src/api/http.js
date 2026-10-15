import axios from 'axios'
import { getPassword, getUsername } from '@/auth/session'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const username = getUsername()
  if (username) {
    config.auth = {
      username,
      password: getPassword() ?? '',
    }
  }
  return config
})

export function apiError(error, fallback) {
  if (!error.response) {
    throw new TypeError('Falha ao conectar com o servidor')
  }

  const data = error.response.data
  throw new Error(data?.detail || data?.message || fallback)
}
