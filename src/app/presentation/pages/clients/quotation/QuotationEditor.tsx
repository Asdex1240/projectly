"use client";

import { ExportPdfDialog } from "@/app/presentation/pages/shared/ExportPdfDialog";
import { ScaledPreview } from "@/app/presentation/pages/shared/ScaledPreview";
import type { RefObject } from "react";
import Link from "next/link";
import { ArrowLeft, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Client, QuotationDocument, QuotationItem } from "@/app/presentation/types/clients/types";
import { QuotationFormFields } from "@/app/presentation/pages/clients/quotation/QuotationFormFields";
import { QuotationItemsTable } from "@/app/presentation/pages/clients/quotation/QuotationItemsTable";
import { QuotationPreview } from "@/app/presentation/pages/clients/quotation/QuotationPreview";

interface QuotationEditorProps {
  client: Client;
  quotation: QuotationDocument;
  pdfRef: RefObject<HTMLDivElement | null>;
  onUpdateFields: (patch: Partial<QuotationDocument>) => void;
  onUpdateItems: (items: QuotationItem[]) => void;
  onExport: () => Promise<void>;
}

export function QuotationEditor({
  client,
  quotation,
  pdfRef,
  onUpdateFields,
  onUpdateItems,
  onExport,
}: QuotationEditorProps) {
  return (
    <div className="flex flex-col gap-4 pb-6">
      <header className="sticky top-14 lg:top-0 z-20 -mx-4 flex items-center gap-3 border-b bg-background/95 px-4 py-2.5 backdrop-blur">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href={`/clients/${client.id}`} />}
        >
          <ArrowLeft />
          {client.name}
        </Button>
        <span className="font-medium">{quotation.number}</span>
        <div className="ml-auto flex items-center gap-2">
          {quotation.shareToken && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                navigator.clipboard.writeText(`${window.location.origin}/share/${quotation.shareToken}`);
                toast.success("Enlace copiado al portapapeles");
              }}
            >
              <Link2 />
              Compartir
            </Button>
          )}
          <ExportPdfDialog onDownload={onExport}>
            <QuotationPreview client={client} quotation={quotation} />
          </ExportPdfDialog>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <QuotationFormFields client={client} quotation={quotation} onUpdate={onUpdateFields} />
          <QuotationItemsTable
            items={quotation.items}
            currency={quotation.currency}
            onChange={onUpdateItems}
          />
        </div>

        <div className="hidden bg-muted/40 lg:block">
          <div className="sticky top-28 lg:top-16 max-h-[calc(100vh-7rem)] lg:max-h-[calc(100vh-4rem)] overflow-auto rounded-lg p-6">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Vista previa</span>
              <Dialog>
                <DialogTrigger render={<Button variant="ghost" size="sm" />}>
                  Ver a tamaño real
                </DialogTrigger>
                <DialogContent className="max-h-[92vh] grid-cols-[minmax(0,1fr)] overflow-auto p-0 sm:max-w-[890px]">
                  <DialogHeader className="sr-only">
                    <DialogTitle>Vista previa a tamaño real</DialogTitle>
                  </DialogHeader>
                  <div className="bg-muted p-4 sm:p-12">
                    <ScaledPreview>
                      <QuotationPreview client={client} quotation={quotation} />
                    </ScaledPreview>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <ScaledPreview>
              <QuotationPreview client={client} quotation={quotation} />
            </ScaledPreview>
          </div>
        </div>
      </div>

      <div
        aria-hidden
        style={{ position: "fixed", left: "-10000px", top: 0, width: "794px", pointerEvents: "none" }}
      >
        <QuotationPreview ref={pdfRef} client={client} quotation={quotation} />
      </div>
    </div>
  );
}
