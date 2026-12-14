"use client";

import { use } from "react";
import { ClientDetailView } from "@/app/presentation/pages/clients/ClientDetailView";
import { useClientDetailPage } from "@/app/presentation/hooks/clients/useClientDetailPage";
import { NotFoundMessage } from "@/app/presentation/pages/shared/NotFoundMessage";
import { PageSkeleton } from "@/app/presentation/pages/shared/PageSkeleton";

export default function ClientDetailPage(props: PageProps<"/clients/[clientId]">) {
  const { clientId } = use(props.params);
  const {
    hydrated,
    client,
    quotations,
    scopes,
    createQuotation,
    importQuotation,
    removeQuotation,
    createScope,
    importScope,
    removeScope,
  } = useClientDetailPage(clientId);

  if (!hydrated) return <PageSkeleton />;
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

  return (
    <ClientDetailView
      client={client}
      quotations={quotations}
      scopes={scopes}
      onCreateQuotation={createQuotation}
      onImportQuotation={importQuotation}
      onDeleteQuotation={removeQuotation}
      onCreateScope={createScope}
      onImportScope={importScope}
      onDeleteScope={removeScope}
    />
  );
}
