"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useClientsStore } from "@/lib/stores/clients-store";
import { useQuotationsStore } from "@/lib/stores/quotations-store";
import { downloadDocumentPdf } from "@/app/presentation/utils/clients/export-pdf";
import type { QuotationDocument, QuotationItem } from "@/app/presentation/types/clients/types";

export function useQuotationEditorPage(clientId: string, quotationId: string) {
  const clientsInitialized = useClientsStore((state) => state.initialized);
  const fetchClients = useClientsStore((state) => state.fetchClients);
  const client = useClientsStore((state) => state.clients.find((c) => c.id === clientId));

  const quotationsInitialized = useQuotationsStore((state) => state.initialized);
  const quotation = useQuotationsStore((state) => state.quotations.find((q) => q.id === quotationId));
  const updateQuotation = useQuotationsStore((state) => state.updateQuotation);
  const fetchQuotations = useQuotationsStore((state) => state.fetchQuotations);

  const pdfRef = useRef<HTMLDivElement>(null);

  useEffect(() => { fetchClients() }, [fetchClients]);
  useEffect(() => { fetchQuotations(clientId) }, [clientId, fetchQuotations]);

  const updateFields = (patch: Partial<QuotationDocument>) => {
    updateQuotation(quotationId, patch);
  };

  const updateItems = (items: QuotationItem[]) => {
    updateQuotation(quotationId, { items });
  };

  const exportPdf = async () => {
    if (!pdfRef.current || !quotation) return;
    try {
      await downloadDocumentPdf(pdfRef.current, `Cotización ${quotation.number}`);
    } catch {
      toast.error("No se pudo generar el PDF. Intenta de nuevo.");
    }
  };

  return {
    hydrated: clientsInitialized && (!client || quotationsInitialized),
    client,
    quotation,
    updateFields,
    updateItems,
    pdfRef,
    exportPdf,
  };
}
