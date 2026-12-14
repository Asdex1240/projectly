"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useClientsStore } from "@/lib/stores/clients-store";
import { useScopesStore } from "@/lib/stores/scopes-store";
import { downloadDocumentPdf } from "@/app/presentation/utils/clients/export-pdf";
import { newScopeSection } from "@/app/presentation/utils/clients/scope-templates";
import type { ScopeDocument, ScopeSection } from "@/app/presentation/types/clients/types";

export function useScopeEditorPage(clientId: string, scopeId: string) {
  const clientsInitialized = useClientsStore((state) => state.initialized);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const client = useClientsStore((state) => state.clients.find((c) => c.id === clientId));

  const scopesInitialized = useScopesStore((state) => state.initialized);
  const scope = useScopesStore((state) => state.scopes.find((s) => s.id === scopeId));
  const updateScope = useScopesStore((state) => state.updateScope);
  const fetchScopes = useScopesStore((state) => state.fetchScopes);

  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchClients() }, [fetchClients]);
  useEffect(() => { fetchScopes(clientId) }, [clientId, fetchScopes]);

  const update = (patch: Partial<ScopeDocument>) => updateScope(scopeId, patch);

  const addSection = (type: ScopeSection["type"]) =>
    updateScope(scopeId, (doc) => ({ ...doc, sections: [...doc.sections, newScopeSection(type)] }));

  const changeSection = (index: number, next: ScopeSection) =>
    updateScope(scopeId, (doc) => {
      const sections = [...doc.sections];
      sections[index] = next;
      return { ...doc, sections };
    });

  const moveSection = (index: number, dir: -1 | 1) =>
    updateScope(scopeId, (doc) => {
      const j = index + dir;
      if (j < 0 || j >= doc.sections.length) return doc;
      const sections = [...doc.sections];
      [sections[index], sections[j]] = [sections[j], sections[index]];
      return { ...doc, sections };
    });

  const removeSection = (index: number) =>
    updateScope(scopeId, (doc) => ({
      ...doc,
      sections: doc.sections.filter((_, i) => i !== index),
    }));

  const exportPdf = async () => {
    if (!pdfRef.current || !scope) return;
    try {
      await downloadDocumentPdf(pdfRef.current, `${scope.docTitle || "Documento"} - Alcance`);
    } catch {
      toast.error("No se pudo generar el PDF. Intenta de nuevo.");
    }
  };

  return {
    hydrated: clientsInitialized && (!client || scopesInitialized),
    client,
    scope,
    pdfRef,
    update,
    addSection,
    changeSection,
    moveSection,
    removeSection,
    exportPdf,
  };
}
