"use client";

import { useEffect } from "react";
import { useProfileStore } from "@/lib/stores/profile-store";
import type { CompanyProfile } from "@/app/presentation/types/profile/types";

export function useProfilePage() {
  const profile = useProfileStore((state) => state.profile);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
  const updateProfile = useProfileStore((state) => state.updateProfile);

  useEffect(() => { fetchProfile() }, [fetchProfile]);

  const update = (next: CompanyProfile) => updateProfile(next)

  return { profile, update };
}
