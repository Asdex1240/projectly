"use client";

import Link from "next/link";
import { FileText, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DeleteDocumentButton } from "@/app/presentation/pages/shared/DeleteDocumentButton";
import { ImportJsonDialog } from "@/app/presentation/pages/shared/ImportJsonDialog";
import {
  QUOTATION_JSON_EXAMPLE,
  QUOTATION_JSON_GUIDE,
} from "@/app/presentation/utils/clients/document-import-guides";
import type { QuotationDocument } from "@/app/presentation/types/clients/types";
import {
  calculateQuotationTotals,
  formatCurrency,
} from "@/app/presentation/utils/clients/quotation-totals";
import { fmtDate, todayIso } from "@/app/presentation/utils/format";

interface QuotationsTabProps {
  clientId: string;
  quotations: QuotationDocument[];
  onCreate: () => void;
  onImport: (raw: string) => void;
  onDelete: (id: string) => void;
}

export function QuotationsTab({
  clientId,
  quotations,
  onCreate,
  onImport,
  onDelete,
}: QuotationsTabProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end gap-2">
        <ImportJsonDialog
          title="Generar cotización desde JSON"
          example={QUOTATION_JSON_EXAMPLE}
          guide={QUOTATION_JSON_GUIDE}
          onImport={onImport}
        />
        <Button onClick={onCreate}>
          <Plus />
          Nueva cotización
        </Button>
      </div>

      {quotations.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed py-14 text-center text-muted-foreground">
          <FileText className="size-8" />
          <p className="text-sm">Este cliente aún no tiene cotizaciones.</p>
          <Button variant="outline" size="sm" onClick={onCreate}>
            Crear la primera
          </Button>
        </div>
      ) : (
        <div className="rounded-lg border overflow-hidden">
          <div className="flex items-center gap-4 border-b bg-muted/50 px-4 py-2.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <div className="flex-1">Número</div>
            <div className="hidden w-32 md:block">Fecha</div>
            <div className="hidden w-32 md:block">Válida hasta</div>
            <div className="hidden w-24 sm:block">Estado</div>
            <div className="w-32 text-right">Total</div>
            <div className="w-8" />
          </div>

          <div className="divide-y">
            {quotations.map((quotation) => {
              const { total } = calculateQuotationTotals(
                quotation.items,
                quotation.taxRate
              );
              const expired = !!quotation.validUntil && quotation.validUntil < todayIso();
              const concepts = quotation.items.length;
              return (
                <div
                  key={quotation.id}
                  className="relative flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
                >
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/clients/${clientId}/quotations/${quotation.id}`}
                      className="text-sm font-medium after:absolute after:inset-0"
                    >
                      {quotation.number}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      {concepts === 0
                        ? "Sin conceptos"
                        : `${concepts} concepto${concepts !== 1 ? "s" : ""}`}
                    </p>
                  </div>

                  <div className="hidden w-32 text-sm text-muted-foreground md:block">
                    {fmtDate(quotation.date)}
                  </div>

                  <div className="hidden w-32 text-sm text-muted-foreground md:block">
                    {fmtDate(quotation.validUntil)}
                  </div>

                  <div className="hidden w-24 sm:block">
                    <Badge variant={expired ? "destructive" : "secondary"}>
                      {expired ? "Vencida" : "Vigente"}
                    </Badge>
                  </div>

                  <div className="w-32 text-right text-sm font-medium tabular-nums">
                    {formatCurrency(total, quotation.currency)}
                  </div>

                  <div className="flex w-8 shrink-0 justify-end">
                    <DeleteDocumentButton
                      title="Eliminar cotización"
                      label={`Eliminar ${quotation.number}`}
                      onConfirm={() => onDelete(quotation.id)}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
