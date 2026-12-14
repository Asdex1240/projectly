"use client";

import Link from "next/link";
import { FileStack, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DeleteDocumentButton } from "@/app/presentation/pages/shared/DeleteDocumentButton";
import { ImportJsonDialog } from "@/app/presentation/pages/shared/ImportJsonDialog";
import {
  SCOPE_JSON_EXAMPLE,
  SCOPE_JSON_GUIDE,
} from "@/app/presentation/utils/clients/document-import-guides";
import type { ScopeDocument } from "@/app/presentation/types/clients/types";
import { fmtDate } from "@/app/presentation/utils/format";
import { formatCurrency } from "@/app/presentation/utils/clients/quotation-totals";

interface ScopesTabProps {
  clientId: string;
  scopes: ScopeDocument[];
  onCreate: () => void;
  onImport: (raw: string) => void;
  onDelete: (id: string) => void;
}

export function ScopesTab({ clientId, scopes, onCreate, onImport, onDelete }: ScopesTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        <ImportJsonDialog
          title="Generar alcance desde JSON"
          example={SCOPE_JSON_EXAMPLE}
          guide={SCOPE_JSON_GUIDE}
          onImport={onImport}
        />
        <Button onClick={onCreate}>
          <Plus />
          Nuevo alcance
        </Button>
      </div>

      {scopes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-14 text-center text-muted-foreground">
          <FileStack className="size-8" />
          <p className="text-sm">Este cliente aún no tiene alcances.</p>
          <Button variant="outline" size="sm" onClick={onCreate}>
            Crear el primero
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <div className="flex items-center gap-4 border-b bg-muted/50 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <div className="flex-1">Título</div>
            <div className="hidden w-32 md:block">Fecha</div>
            <div className="hidden w-24 sm:block">Versión</div>
            <div className="w-32 text-right">Total</div>
            <div className="w-8" />
          </div>

          <div className="divide-y">
            {scopes.map((scope) => (
              <div
                key={scope.id}
                className="relative flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
              >
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/clients/${clientId}/scopes/${scope.id}`}
                    className="text-sm font-medium after:absolute after:inset-0"
                  >
                    {scope.docTitle || "Sin título"}
                  </Link>
                  <p className="text-xs text-muted-foreground">{scope.currency}</p>
                </div>

                <div className="hidden w-32 text-sm text-muted-foreground md:block">
                  {fmtDate(scope.date)}
                </div>

                <div className="hidden w-24 text-sm text-muted-foreground sm:block">
                  {scope.version ? `v${scope.version}` : "—"}
                </div>

                <div className="w-32 text-right text-sm font-medium tabular-nums">
                  {scope.quoteTotal != null
                    ? formatCurrency(scope.quoteTotal, scope.currency)
                    : "—"}
                </div>

                <div className="flex w-8 shrink-0 justify-end">
                  <DeleteDocumentButton
                    title="Eliminar alcance"
                    label={`Eliminar ${scope.docTitle || "alcance"}`}
                    onConfirm={() => onDelete(scope.id)}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
