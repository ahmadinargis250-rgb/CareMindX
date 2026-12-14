const refreshExcluded = new Set([
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/psychologists/register',
  '/api/auth/refresh',
  '/api/auth/logout',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/verify-email',
])

export class ApiError extends Error {
  constructor(message, status, code) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export async function apiFetch(path, options = {}) {
  const { retryOnUnauthorized = true, ...init } = options
  const request = () => fetch(path, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...init.headers,
    },
  })
  let response = await request()
  const endpoint = path.split('?')[0]
  if (response.status === 401 && retryOnUnauthorized && !refreshExcluded.has(endpoint)) {
    const refreshed = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
    })
    if (refreshed.ok) response = await request()
  }
  return response
}

export async function apiRequest(path, options) {
  const response = await apiFetch(path, options)
  let data
  try {
    data = await response.json()
  } catch {
    data = null
  }
  if (!response.ok) {
    throw new ApiError(data?.error || 'The request could not be completed.', response.status, data?.code)
  }
  if (!data) throw new ApiError('The server returned an invalid response.', response.status)
  return data
}
