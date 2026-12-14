"use client";

import { create } from 'zustand'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api/client'
import { mapScope, scopeToBody } from '@/lib/api/mappers'
import type { ScopeDocument } from '@/app/presentation/types/clients/types'

type AddResult = { ok: true; doc: ScopeDocument } | { ok: false; error: string }

interface ScopesState {
  scopes: ScopeDocument[]
  initialized: boolean
  fetchScopes: (clientId: string) => Promise<void>
  addScope: (clientId: string, body: Partial<ScopeDocument>) => Promise<AddResult>
  updateScope: (
    id: string,
    updater: Partial<ScopeDocument> | ((doc: ScopeDocument) => ScopeDocument)
  ) => Promise<void>
  removeScope: (id: string) => Promise<void>
  removeByClientId: (clientId: string) => void
}

export const useScopesStore = create<ScopesState>()((set, get) => ({
  scopes: [],
  initialized: false,

  fetchScopes: async (clientId) => {
    const res = await apiFetch(`/api/v1/clients/${clientId}/scopes`)
    if (!res.ok) return
    const data = await res.json()
    const fetched = data.map(mapScope)
    set((state) => ({
      scopes: [
        ...state.scopes.filter((s) => s.clientId !== clientId),
        ...fetched,
      ],
      initialized: true,
    }))
  },

  addScope: async (clientId, body) => {
    const res = await apiFetch(`/api/v1/clients/${clientId}/scopes`, {
      method: 'POST',
      body: JSON.stringify(scopeToBody(body)),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al crear alcance' }
    const doc = mapScope(data)
    set((state) => ({ scopes: [doc, ...state.scopes] }))
    return { ok: true, doc }
  },

  updateScope: async (id, updater) => {
    set((state) => ({
      scopes: state.scopes.map((s) => {
        if (s.id !== id) return s
        const next = typeof updater === 'function' ? updater(s) : { ...s, ...updater }
        return { ...next, updatedAt: new Date().toISOString() }
      }),
    }))
    const current = get().scopes.find((s) => s.id === id)
    if (!current) return
    const res = await apiFetch(`/api/v1/clients/${current.clientId}/scopes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(scopeToBody(current)),
    })
    if (!res.ok) toast.error('Error al guardar alcance')
  },

  removeScope: async (id) => {
    const current = get().scopes.find((s) => s.id === id)
    if (!current) return
    const res = await apiFetch(
      `/api/v1/clients/${current.clientId}/scopes/${id}`,
      { method: 'DELETE' }
    )
    if (!res.ok) return
    set((state) => ({ scopes: state.scopes.filter((s) => s.id !== id) }))
  },

  removeByClientId: (clientId) =>
    set((state) => ({ scopes: state.scopes.filter((s) => s.clientId !== clientId) })),
}))
