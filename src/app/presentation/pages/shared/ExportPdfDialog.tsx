"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScaledPreview } from "@/app/presentation/pages/shared/ScaledPreview";

export function ExportPdfDialog({
  children,
  onDownload,
  label = "Exportar PDF",
}: {
  children: React.ReactNode;
  onDownload: () => Promise<void>;
  label?: string;
}) {
  const [downloading, setDownloading] = useState(false);

  const download = async () => {
    setDownloading(true);
    await onDownload();
    setDownloading(false);
  };

  return (
    <Dialog>
      <DialogTrigger render={<Button size="sm" />}>
        <Download />
        {label}
      </DialogTrigger>
      <DialogContent className="flex max-h-[92vh] flex-col gap-0 overflow-hidden p-0 sm:max-w-[890px]">
        <DialogHeader className="border-b px-4 py-3">
          <DialogTitle>Vista previa</DialogTitle>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-auto bg-muted p-4 sm:p-12">
          <ScaledPreview>{children}</ScaledPreview>
        </div>
        <div className="flex justify-end border-t px-4 py-3">
          <Button onClick={download} disabled={downloading}>
            {downloading ? <Loader2 className="animate-spin" /> : <Download />}
            {downloading ? "Generando…" : "Descargar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
