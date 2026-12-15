export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api'

export class ApiError extends Error {
  status: number
  data?: unknown

  constructor(status: number, message: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

interface FetchOptions extends RequestInit {
  token?: string | null
}

export async function apiFetch<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
  const { token, headers: customHeaders, ...rest } = options

  const headers = new Headers(customHeaders || {})
  if (!headers.has('Content-Type') && !(rest.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`

  const response = await fetch(url, {
    ...rest,
    headers,
  })

  if (!response.ok) {
    let errorMsg = `API Error ${response.status}: ${response.statusText}`
    let errorData: unknown = null
    try {
      const text = await response.text()
      if (text) {
        try {
          const json = JSON.parse(text)
          errorData = json
          errorMsg = json.message || json.error || JSON.stringify(json)
        } catch {
          errorMsg = text
        }
      }
    } catch {
      // ignore
    }
    throw new ApiError(response.status, errorMsg, errorData)
  }

  if (response.status === 204) {
    return {} as T
  }

  const contentType = response.headers.get('content-type')
  if (contentType && contentType.includes('application/json')) {
    return response.json()
  }

  return (await response.text()) as unknown as T
}
