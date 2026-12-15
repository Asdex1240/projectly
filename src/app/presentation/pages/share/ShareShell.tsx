"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ExportPdfDialog } from "@/app/presentation/pages/shared/ExportPdfDialog";
import { downloadDocumentPdf } from "@/app/presentation/utils/clients/export-pdf";

export interface ShareNavItem {
  id: string;
  label: string;
}

/** Color de marca seguro y el color de texto que contrasta sobre él. */
export function brandColors(value: string, fallback: string) {
  const accent = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value) ? value : fallback;
  let hex = accent.slice(1);
  if (hex.length === 3) hex = [...hex].map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const onAccent = r * 0.299 + g * 0.587 + b * 0.114 > 160 ? "#0f172a" : "#ffffff";
  return { accent, onAccent };
}

function useActiveSection(items: ShareNavItem[]) {
  const [active, setActive] = useState(items[0]?.id);
  const key = items.map((i) => i.id).join("|");

  useEffect(() => {
    const onScroll = () => {
      const ids = key.split("|");
      // La última sección que ya pasó bajo la barra; al final de la página, la última.
      const atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      const passed = ids.filter((id) => {
        const el = document.getElementById(id);
        return el && el.getBoundingClientRect().top <= 140;
      });
      setActive(atBottom && window.scrollY > 0 ? ids[ids.length - 1] : (passed.at(-1) ?? ids[0]));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [key]);

  return active;
}

interface ShareShellProps {
  brand: string;
  logo?: string | null;
  nav: ShareNavItem[];
  pdfTitle: string;
  /** Versión A4 del documento, usada solo para generar el PDF. */
  pdfDocument: (ref?: React.Ref<HTMLDivElement>) => React.ReactNode;
  hero: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}

export function ShareShell({
  brand,
  logo,
  nav,
  pdfTitle,
  pdfDocument,
  hero,
  footer,
  children,
}: ShareShellProps) {
  const active = useActiveSection(nav);
  const [pdfNode, setPdfNode] = useState<HTMLDivElement | null>(null);

  const exportPdf = async () => {
    if (!pdfNode) return;
    try {
      await downloadDocumentPdf(pdfNode, pdfTitle);
    } catch {
      toast.error("No se pudo generar el PDF. Intenta de nuevo.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {logo ? <img src={logo} alt="" className="size-8 object-contain" /> : null}
            <span className="truncate font-semibold text-slate-900">{brand}</span>
          </div>
          <ExportPdfDialog label="Descargar PDF" onDownload={exportPdf}>
            {pdfDocument()}
          </ExportPdfDialog>
        </div>
        {nav.length > 1 ? (
          <nav aria-label="Secciones" className="mx-auto max-w-5xl overflow-x-auto px-4 sm:px-6">
            <ul className="flex gap-1 pb-2">
              {nav.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={active === item.id ? "location" : undefined}
                    className="block whitespace-nowrap rounded-full px-3 py-1.5 text-sm text-slate-500 transition-colors hover:text-slate-900 aria-[current]:bg-slate-900 aria-[current]:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      {hero}

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14">{children}</main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-8 text-sm text-slate-500 sm:px-6">{footer}</div>
      </footer>

      <div aria-hidden className="pointer-events-none fixed top-0 -left-[10000px] w-[794px]">
        {pdfDocument(setPdfNode)}
      </div>
    </div>
  );
}

export function HeroFact({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wider opacity-70">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}
