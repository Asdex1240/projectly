"use client";

import { create } from 'zustand'

export const MAX_CLIENTS = 100
import { apiFetch } from '@/lib/api/client'
import { mapClient } from '@/lib/api/mappers'
import type { Client } from '@/app/presentation/types/clients/types'

type AddResult = { ok: true; client: Client } | { ok: false; error: string }

interface ClientsState {
  clients: Client[]
  initialized: boolean
  fetchClients: () => Promise<void>
  addClient: (input: Omit<Client, 'id' | 'createdAt'>) => Promise<AddResult>
  updateClient: (id: string, input: Omit<Client, 'id' | 'createdAt'>) => Promise<void>
  removeClient: (id: string) => Promise<void>
}

export const useClientsStore = create<ClientsState>()((set) => ({
  clients: [],
  initialized: false,

  fetchClients: async () => {
    const res = await apiFetch('/api/v1/clients')
    if (!res.ok) return
    const data = await res.json()
    set({ clients: data.map(mapClient), initialized: true })
  },

  addClient: async (input) => {
    const res = await apiFetch('/api/v1/clients', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al crear cliente' }
    const client = mapClient(data)
    set((state) => ({ clients: [...state.clients, client] }))
    return { ok: true, client }
  },

  updateClient: async (id, input) => {
    const res = await apiFetch(`/api/v1/clients/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    })
    if (!res.ok) return
    const data = await res.json()
    const client = mapClient(data)
    set((state) => ({ clients: state.clients.map((c) => (c.id === id ? client : c)) }))
  },

  removeClient: async (id) => {
    const res = await apiFetch(`/api/v1/clients/${id}`, { method: 'DELETE' })
    if (!res.ok) return
    set((state) => ({ clients: state.clients.filter((c) => c.id !== id) }))
  },
}))
