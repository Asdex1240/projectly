"use client";

import { use } from "react";
import { QuotationEditor } from "@/app/presentation/pages/clients/quotation/QuotationEditor";
import { useQuotationEditorPage } from "@/app/presentation/hooks/clients/useQuotationEditorPage";
import { NotFoundMessage } from "@/app/presentation/pages/shared/NotFoundMessage";
import { PageSkeleton } from "@/app/presentation/pages/shared/PageSkeleton";

export default function QuotationEditorPage(
  props: PageProps<"/clients/[clientId]/quotations/[quotationId]">
) {
  const { clientId, quotationId } = use(props.params);
  const { hydrated, client, quotation, updateFields, updateItems, pdfRef, exportPdf } =
    useQuotationEditorPage(clientId, quotationId);

  if (!hydrated) return <PageSkeleton rows={2} />;
  if (!client) {
    return (
      <NotFoundMessage
        title="Cliente no encontrado"
        description="Puede que se haya eliminado o que el enlace sea incorrecto."
        href="/clients"
        linkLabel="Ver clientes"
      />
    );
  }
  if (!quotation) {
    return (
      <NotFoundMessage
        title="Cotización no encontrada"
        description="Puede que se haya eliminado o que el enlace sea incorrecto."
        href={`/clients/${clientId}`}
        linkLabel="Volver al cliente"
      />
    );
  }

  return (
    <QuotationEditor
      client={client}
      quotation={quotation}
      pdfRef={pdfRef}
      onUpdateFields={updateFields}
      onUpdateItems={updateItems}
      onExport={exportPdf}
    />
  );
}
