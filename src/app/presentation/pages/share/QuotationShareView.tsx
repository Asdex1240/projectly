"use client";

import { QuotationPreview } from "@/app/presentation/pages/clients/quotation/QuotationPreview";
import { formatDate } from "@/app/presentation/pages/clients/scope/ScopePreview";
import { HeroFact, ShareShell, brandColors } from "@/app/presentation/pages/share/ShareShell";
import { calculateQuotationTotals, formatCurrency } from "@/app/presentation/utils/clients/quotation-totals";
import { todayIso } from "@/app/presentation/utils/format";
import type { Client, QuotationDocument } from "@/app/presentation/types/clients/types";

interface QuotationShareViewProps {
  client: Client;
  quotation: QuotationDocument;
}

export function QuotationShareView({ client, quotation }: QuotationShareViewProps) {
  const { accent, onAccent } = brandColors(quotation.issuer.brandColor, "#111827");
  const { subtotal, taxAmount, total } = calculateQuotationTotals(
    quotation.items,
    quotation.taxRate
  );
  const money = (amount: number) => formatCurrency(amount, quotation.currency);
  const company = quotation.issuer.name || "Cotización";
  // Ambas son fechas AAAA-MM-DD, así que se comparan como texto.
  const validUntil = quotation.validUntil.slice(0, 10);
  const expired = validUntil !== "" && validUntil < todayIso();

  const notes = [
    { id: "notas", label: "Notas", body: quotation.notes },
    { id: "terminos", label: "Términos y condiciones", body: quotation.terms },
  ].filter((n) => n.body);

  return (
    <ShareShell
      brand={company}
      logo={quotation.issuer.logo}
      nav={[{ id: "detalle", label: "Detalle" }, ...notes]}
      pdfTitle={`Cotización ${quotation.number}`}
      pdfDocument={(ref) => <QuotationPreview ref={ref} client={client} quotation={quotation} />}
      hero={
        <div style={{ background: accent, color: onAccent }}>
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-sm font-medium opacity-80">
              Cotización {quotation.number} para {client.name}
              {client.company ? ` · ${client.company}` : ""}
            </p>
            <p className="mt-4 text-4xl font-bold tracking-tight tabular-nums sm:text-6xl">
              {money(total)}
            </p>
            {validUntil ? (
              <p
                className={`mt-4 inline-block rounded-full px-3 py-1 text-sm font-medium ${
                  expired ? "bg-amber-100 text-amber-900" : "bg-white text-slate-900"
                }`}
              >
                {expired ? "Venció el " : "Válida hasta el "}
                {formatDate(validUntil)}
              </p>
            ) : null}
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <HeroFact label="Emisión" value={formatDate(quotation.date)} />
              {quotation.preparedBy ? (
                <HeroFact label="Preparado por" value={quotation.preparedBy} />
              ) : null}
            </dl>
          </div>
        </div>
      }
      footer={
        <>
          <p className="font-semibold text-slate-900">{company}</p>
          {quotation.preparedBy ? <p>{quotation.preparedBy}</p> : null}
        </>
      }
    >
      <div id="detalle" className="grid scroll-mt-32 items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">Qué incluye</h2>
          <ul className="space-y-3">
            {quotation.items.map((item) => (
              <li key={item.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <h3 className="min-w-0 flex-1 basis-48 font-semibold text-slate-900">
                    {item.description}
                  </h3>
                  <span className="font-semibold tabular-nums text-slate-900">
                    {money(item.quantity * item.unitPrice)}
                  </span>
                </div>
                <p className="mt-1 text-sm tabular-nums text-slate-500">
                  {item.quantity} × {money(item.unitPrice)}
                </p>
                {item.subItems.length > 0 ? (
                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
                    {item.subItems.map((sub) => (
                      <li key={sub.id} className="flex gap-3">
                        <span
                          className="mt-2 size-1.5 shrink-0 rounded-full"
                          style={{ background: accent }}
                        />
                        {sub.description}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:sticky lg:top-32">
          <h2 className="font-semibold text-slate-900">Resumen</h2>
          <dl className="mt-4 space-y-2 text-sm tabular-nums">
            <div className="flex justify-between text-slate-500">
              <dt>Subtotal</dt>
              <dd>{money(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-slate-500">
              <dt>IVA ({quotation.taxRate}%)</dt>
              <dd>{money(taxAmount)}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-slate-200 pt-3 font-bold text-slate-900">
              <dt>Total</dt>
              <dd className="text-xl">{money(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>

      {notes.map((note) => (
        <section key={note.id} id={note.id} className="mt-14 scroll-mt-32">
          <h2 className="mb-4 text-2xl font-bold tracking-tight text-slate-900">{note.label}</h2>
          <p className="max-w-3xl whitespace-pre-line leading-relaxed text-slate-600">{note.body}</p>
        </section>
      ))}
    </ShareShell>
  );
}
