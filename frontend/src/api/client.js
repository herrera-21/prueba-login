import axios from 'axios'

export const TOKEN_KEY = 'stockly.auth.token'
export const USER_KEY = 'stockly.auth.user'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
})

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url ?? ''

    if (status === 401 && !url.includes('/auth/login')) {
      unauthorizedHandler?.()
    }

    return Promise.reject(error)
  },
)

export function getApiErrorMessage(
  error,
  fallback = 'Ocurrió un error inesperado. Intenta nuevamente.',
) {
  if (!error.response) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté en ejecución.'
  }

  return (
    error.response.data?.detail ||
    error.response.data?.title ||
    fallback
  )
}

export function getFieldErrors(error) {
  return error.response?.data?.errors ?? {}
}

export default api
