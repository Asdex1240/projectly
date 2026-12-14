"use client";

import { create } from 'zustand'
import { toast } from 'sonner'
import { apiFetch } from '@/lib/api/client'
import { mapQuotation, quotationToBody } from '@/lib/api/mappers'
import type { QuotationDocument } from '@/app/presentation/types/clients/types'

type AddResult = { ok: true; doc: QuotationDocument } | { ok: false; error: string }

interface QuotationsState {
  quotations: QuotationDocument[]
  initialized: boolean
  fetchQuotations: (clientId: string) => Promise<void>
  addQuotation: (clientId: string, body: Partial<QuotationDocument>) => Promise<AddResult>
  updateQuotation: (
    id: string,
    updater: Partial<QuotationDocument> | ((doc: QuotationDocument) => QuotationDocument)
  ) => Promise<void>
  removeQuotation: (id: string) => Promise<void>
  removeByClientId: (clientId: string) => void
}

export const useQuotationsStore = create<QuotationsState>()((set, get) => ({
  quotations: [],
  initialized: false,

  fetchQuotations: async (clientId) => {
    const res = await apiFetch(`/api/v1/clients/${clientId}/quotations`)
    if (!res.ok) return
    const data = await res.json()
    const fetched = data.map(mapQuotation)
    set((state) => ({
      quotations: [
        ...state.quotations.filter((q) => q.clientId !== clientId),
        ...fetched,
      ],
      initialized: true,
    }))
  },

  addQuotation: async (clientId, body) => {
    const res = await apiFetch(`/api/v1/clients/${clientId}/quotations`, {
      method: 'POST',
      body: JSON.stringify(quotationToBody(body)),
    })
    const data = await res.json()
    if (!res.ok) return { ok: false, error: data.errors?.[0] ?? 'Error al crear cotización' }
    const doc = mapQuotation(data)
    set((state) => ({ quotations: [doc, ...state.quotations] }))
    return { ok: true, doc }
  },

  updateQuotation: async (id, updater) => {
    set((state) => ({
      quotations: state.quotations.map((q) => {
        if (q.id !== id) return q
        const next = typeof updater === 'function' ? updater(q) : { ...q, ...updater }
        return { ...next, updatedAt: new Date().toISOString() }
      }),
    }))
    const current = get().quotations.find((q) => q.id === id)
    if (!current) return
    const res = await apiFetch(`/api/v1/clients/${current.clientId}/quotations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(quotationToBody(current)),
    })
    if (!res.ok) toast.error('Error al guardar cotización')
  },

  removeQuotation: async (id) => {
    const current = get().quotations.find((q) => q.id === id)
    if (!current) return
    const res = await apiFetch(
      `/api/v1/clients/${current.clientId}/quotations/${id}`,
      { method: 'DELETE' }
    )
    if (!res.ok) return
    set((state) => ({ quotations: state.quotations.filter((q) => q.id !== id) }))
  },

  removeByClientId: (clientId) =>
    set((state) => ({ quotations: state.quotations.filter((q) => q.clientId !== clientId) })),
}))
