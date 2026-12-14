"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useShallow } from "zustand/react/shallow";
import { useClientsStore } from "@/lib/stores/clients-store";
import { useQuotationsStore } from "@/lib/stores/quotations-store";
import { useScopesStore } from "@/lib/stores/scopes-store";
import { useProfileStore } from "@/lib/stores/profile-store";
import { generateQuotationNumber } from "@/app/presentation/utils/clients/quotation-totals";
import { createEmptyScopeDocument } from "@/app/presentation/utils/clients/scope-templates";
import {
  parseQuotationJson,
  parseScopeJson,
} from "@/app/presentation/utils/clients/document-import";

export function useClientDetailPage(clientId: string) {
  const router = useRouter();

  const client = useClientsStore((state) => state.clients.find((c) => c.id === clientId));
  const clientsInitialized = useClientsStore((state) => state.initialized);
  const fetchClients = useClientsStore((state) => state.fetchClients);

  const quotations = useQuotationsStore(
    useShallow((state) => state.quotations.filter((q) => q.clientId === clientId))
  );
  const scopes = useScopesStore(
    useShallow((state) => state.scopes.filter((s) => s.clientId === clientId))
  );
  const quotationsInitialized = useQuotationsStore((state) => state.initialized);

  const fetchQuotations = useQuotationsStore((state) => state.fetchQuotations);
  const addQuotation = useQuotationsStore((state) => state.addQuotation);
  const removeQuotation = useQuotationsStore((state) => state.removeQuotation);

  const fetchScopes = useScopesStore((state) => state.fetchScopes);
  const addScope = useScopesStore((state) => state.addScope);
  const removeScope = useScopesStore((state) => state.removeScope);

  const profile = useProfileStore((state) => state.profile);
  const fetchProfile = useProfileStore((state) => state.fetchProfile);
  const profileInitialized = useProfileStore((state) => state.initialized);

  useEffect(() => { fetchClients() }, [fetchClients]);
  useEffect(() => { fetchQuotations(clientId) }, [clientId, fetchQuotations]);
  useEffect(() => { fetchScopes(clientId) }, [clientId, fetchScopes]);
  useEffect(() => { if (!profileInitialized) fetchProfile() }, [profileInitialized, fetchProfile]);

  const createQuotation = async () => {
    const now = new Date().toISOString();
    const result = await addQuotation(clientId, {
      number: generateQuotationNumber(),
      date: now.slice(0, 10),
      validUntil: now.slice(0, 10),
      currency: "MXN",
      issuer: { name: profile.name, logo: profile.logo, brandColor: profile.brandColor ?? "#111827" },
      preparedBy: profile.preparedBy,
      items: [],
      notes: "",
      terms: "Pago: 50% al confirmar, 50% contra entrega.\nFacturación se emite contra pago recibido.",
      taxRate: 16,
    });
    if (result.ok) router.push(`/clients/${clientId}/quotations/${result.doc.id}`);
  };

  const createScope = async () => {
    const doc = createEmptyScopeDocument(clientId, profile);
    const result = await addScope(clientId, doc);
    if (result.ok) router.push(`/clients/${clientId}/scopes/${result.doc.id}`);
  };

  const importQuotation = async (raw: string) => {
    const doc = parseQuotationJson(raw, clientId, profile);
    const result = await addQuotation(clientId, doc);
    if (result.ok) router.push(`/clients/${clientId}/quotations/${result.doc.id}`);
  };

  const importScope = async (raw: string) => {
    const doc = parseScopeJson(raw, clientId, profile);
    const result = await addScope(clientId, doc);
    if (result.ok) router.push(`/clients/${clientId}/scopes/${result.doc.id}`);
  };

  return {
    hydrated: clientsInitialized && (!client || quotationsInitialized),
    client,
    quotations,
    scopes,
    createQuotation,
    importQuotation,
    removeQuotation,
    createScope,
    importScope,
    removeScope,
  };
}
