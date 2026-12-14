"use client";

import { use } from "react";
import { ScopeEditor } from "@/app/presentation/pages/clients/scope/ScopeEditor";
import { useScopeEditorPage } from "@/app/presentation/hooks/clients/useScopeEditorPage";
import { NotFoundMessage } from "@/app/presentation/pages/shared/NotFoundMessage";
import { PageSkeleton } from "@/app/presentation/pages/shared/PageSkeleton";

export default function ScopeEditorPage(props: PageProps<"/clients/[clientId]/scopes/[scopeId]">) {
  const { clientId, scopeId } = use(props.params);
  const {
    hydrated,
    client,
    scope,
    pdfRef,
    update,
    addSection,
    changeSection,
    moveSection,
    removeSection,
    exportPdf,
  } = useScopeEditorPage(clientId, scopeId);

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
  if (!scope) {
    return (
      <NotFoundMessage
        title="Alcance no encontrado"
        description="Puede que se haya eliminado o que el enlace sea incorrecto."
        href={`/clients/${clientId}`}
        linkLabel="Volver al cliente"
      />
    );
  }

  return (
    <ScopeEditor
      client={client}
      scope={scope}
      pdfRef={pdfRef}
      onUpdate={update}
      onAddSection={addSection}
      onChangeSection={changeSection}
      onMoveSection={moveSection}
      onRemoveSection={removeSection}
      onExport={exportPdf}
    />
  );
}
