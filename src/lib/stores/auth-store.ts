"use client";

import { create } from 'zustand'
import { setTokens, clearTokens, hasToken, getToken } from '@/lib/api/client'

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'

interface AuthState {
  authenticated: boolean
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  register: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => Promise<void>
  hydrate: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  authenticated: false,

  hydrate: () => set({ authenticated: hasToken() }),

  login: async (email, password) => {
    const res = await fetch(`${BASE}/api/v1/auth/session`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al iniciar sesión' }
    setTokens(data.token, data.refresh_token)
    set({ authenticated: true })
    return { ok: true }
  },

  register: async (email, password) => {
    const res = await fetch(`${BASE}/api/v1/auth/registration`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al registrarse' }
    setTokens(data.token, data.refresh_token)
    set({ authenticated: true })
    return { ok: true }
  },

  logout: async () => {
    const token = getToken()
    if (token) {
      fetch(`${BASE}/api/v1/auth/session`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {})
    }
    clearTokens()
    set({ authenticated: false })
  },
}))
