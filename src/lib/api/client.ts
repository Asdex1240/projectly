const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'

const TOKEN_KEY = 'projectly:token'
const REFRESH_KEY = 'projectly:refresh_token'

export function getToken() {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(TOKEN_KEY)
}

export function hasToken() {
  return !!getToken()
}

export function setTokens(token: string, refreshToken: string) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(REFRESH_KEY, refreshToken)
  document.cookie = 'projectly:auth=1; path=/'
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  document.cookie = 'projectly:auth=; path=/; max-age=0'
}

async function tryRefresh(): Promise<string | null> {
  const refresh = typeof window !== 'undefined' ? localStorage.getItem(REFRESH_KEY) : null
  if (!refresh) return null
  const res = await fetch(`${BASE}/api/v1/auth/refresh`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: refresh }),
  })
  if (!res.ok) return null
  const data = await res.json()
  setTokens(data.token, data.refresh_token)
  return data.token
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string> ?? {}),
  }

  let res = await fetch(`${BASE}${path}`, { ...options, headers })

  if (res.status === 401) {
    const newToken = await tryRefresh()
    if (!newToken) {
      clearTokens()
      window.location.href = '/login'
      throw new Error('session expired')
    }
    res = await fetch(`${BASE}${path}`, {
      ...options,
      headers: { ...headers, Authorization: `Bearer ${newToken}` },
    })
  }

  return res
}
