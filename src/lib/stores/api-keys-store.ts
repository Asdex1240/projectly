"use client";

import { create } from 'zustand'
import { apiFetch } from '@/lib/api/client'
import { mapApiKey } from '@/lib/api/mappers'
import type { ApiKey, NewApiKey } from '@/app/presentation/types/api-keys/types'

export const MAX_API_KEYS = 10

type AddResult = { ok: true; token: string } | { ok: false; error: string }

interface ApiKeysState {
  apiKeys: ApiKey[]
  initialized: boolean
  fetchApiKeys: () => Promise<boolean>
  addApiKey: (input: NewApiKey) => Promise<AddResult>
  revokeApiKey: (id: string) => Promise<boolean>
}

export const useApiKeysStore = create<ApiKeysState>()((set) => ({
  apiKeys: [],
  initialized: false,

  fetchApiKeys: async () => {
    const res = await apiFetch('/api/v1/api_keys')
    if (!res.ok) return false
    const data = await res.json()
    set({ apiKeys: data.map(mapApiKey), initialized: true })
    return true
  },

  addApiKey: async (input) => {
    const res = await apiFetch('/api/v1/api_keys', {
      method: 'POST',
      body: JSON.stringify({ name: input.name, expires_at: input.expiresAt }),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al crear la API key' }
    // El token no se guarda en el store: solo se muestra una vez.
    set((state) => ({ apiKeys: [mapApiKey(data), ...state.apiKeys] }))
    return { ok: true, token: data.token }
  },

  revokeApiKey: async (id) => {
    const res = await apiFetch(`/api/v1/api_keys/${id}`, { method: 'DELETE' })
    if (!res.ok) return false
    set((state) => ({ apiKeys: state.apiKeys.filter((k) => k.id !== id) }))
    return true
  },
}))
