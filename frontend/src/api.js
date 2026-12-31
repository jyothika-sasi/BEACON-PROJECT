const API_BASE_URL = 'http://127.0.0.1:8000'

export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem('beaconToken')
  const headers = new Headers(options.headers)

  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    const message =
      typeof data?.detail === 'string'
        ? data.detail
        : `Request failed (${response.status})`

    throw new Error(message)
  }

  return data
}

export function clearSession() {
  sessionStorage.removeItem('beaconToken')
  localStorage.removeItem('beaconUser')
}