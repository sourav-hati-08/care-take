import axios from 'axios'

function resolveApiBaseUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '')
  if (!trimmed) return '/api'
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

// Single shared Axios instance. Sends HTTP-only cookies automatically via withCredentials.
export const apiClient = axios.create({
  baseURL: resolveApiBaseUrl(import.meta.env.VITE_API_URL),
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

let unauthorizedHandler = null

// Registers a callback invoked when a protected request unexpectedly returns 401.
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

const SKIP_AUTO_LOGOUT_PATHS = ['/auth/me', '/auth/login', '/auth/register']

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status
    const requestUrl = error?.config?.url || ''
    const shouldSkip = SKIP_AUTO_LOGOUT_PATHS.some((path) =>
      requestUrl.includes(path),
    )

    if (status === 401 && !shouldSkip && typeof unauthorizedHandler === 'function') {
      unauthorizedHandler()
    }

    return Promise.reject(error)
  },
)
