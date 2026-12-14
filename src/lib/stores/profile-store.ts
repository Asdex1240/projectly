"use client";

import { create } from 'zustand'
import { apiFetch } from '@/lib/api/client'
import { mapProfile } from '@/lib/api/mappers'
import type { CompanyProfile } from '@/app/presentation/types/profile/types'

interface ProfileState {
  profile: CompanyProfile
  initialized: boolean
  fetchProfile: () => Promise<void>
  updateProfile: (patch: Partial<CompanyProfile>) => Promise<boolean>
}

const EMPTY: CompanyProfile = { name: '', logo: null, brandColor: '#111827', preparedBy: '', contact: '' }

export const useProfileStore = create<ProfileState>()((set) => ({
  profile: EMPTY,
  initialized: false,

  fetchProfile: async () => {
    const res = await apiFetch('/api/v1/profile')
    if (!res.ok) return
    const data = await res.json()
    const { id: _id, updatedAt: _updatedAt, ...profile } = mapProfile(data)
    set({ profile, initialized: true })
  },

  updateProfile: async (patch) => {
    set((state) => ({ profile: { ...state.profile, ...patch } }))
    const res = await apiFetch('/api/v1/profile', {
      method: 'PATCH',
      body: JSON.stringify({
        name: patch.name,
        logo: patch.logo,
        brand_color: patch.brandColor,
        prepared_by: patch.preparedBy,
        contact: patch.contact,
      }),
    })
    return res.ok
  },
}))
