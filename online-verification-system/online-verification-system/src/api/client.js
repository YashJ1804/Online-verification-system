import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || '/api'
const TOKEN_KEY = 'ovs_access_token'
const REFRESH_KEY = 'ovs_refresh_token'
const SESSION_KEY = 'ovs_current_user'

const apiClient = axios.create({
  baseURL: API_BASE,
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshPromise = null

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !originalRequest?.url?.includes('/auth/login/') &&
      !originalRequest?.url?.includes('/auth/refresh/')
    ) {
      const refreshToken = localStorage.getItem(REFRESH_KEY)
      if (!refreshToken) {
        return Promise.reject(error)
      }

      originalRequest._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${API_BASE}/auth/refresh/`, { refresh: refreshToken })
            .then((res) => {
              const newAccess = res.data?.access
              if (newAccess) {
                localStorage.setItem(TOKEN_KEY, newAccess)
              }
              return newAccess
            })
            .finally(() => {
              refreshPromise = null
            })
        }

        const newAccess = await refreshPromise
        if (newAccess) {
          originalRequest.headers.Authorization = `Bearer ${newAccess}`
          return apiClient(originalRequest)
        }
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        localStorage.removeItem(REFRESH_KEY)
        localStorage.removeItem(SESSION_KEY)
      }
    }

    return Promise.reject(error)
  }
)

export function getApiErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data
  if (typeof data?.message === 'string' && data.message) return data.message
  if (typeof data?.detail === 'string' && data.detail) return data.detail
  return fallback
}

export default apiClient