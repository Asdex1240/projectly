"use client";

import { Check } from "lucide-react";
import {
  ScopePreview,
  formatDate,
  formatMoney,
  paragraphs,
} from "@/app/presentation/pages/clients/scope/ScopePreview";
import { HeroFact, ShareShell, brandColors } from "@/app/presentation/pages/share/ShareShell";
import type {
  Client,
  ScopeDocument,
  ScopeSection,
  ScopeTable,
} from "@/app/presentation/types/clients/types";

function Tables({ tables }: { tables?: ScopeTable[] }) {
  const visible = (tables ?? []).filter(
    (t) => t.columns.some((c) => c.trim()) || t.rows.some((r) => r.some((c) => c.trim()))
  );

  return visible.map((table) => (
    <div key={table.id} className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {table.title ? <h3 className="px-5 pt-4 font-semibold text-slate-900">{table.title}</h3> : null}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200">
              {table.columns.map((col, i) => (
                <th key={i} className="px-5 py-3 font-semibold text-slate-600">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {table.rows.map((row, ri) => (
              <tr key={ri} className="hover:bg-slate-50">
                {row.map((cell, ci) => (
                  <td key={ci} className="px-5 py-3 align-top">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  ));
}

function SectionBody({
  section: s,
  currency,
  accent,
  onAccent,
}: {
  section: ScopeSection;
  currency: string;
  accent: string;
  onAccent: string;
}) {
  switch (s.type) {
    case "text":
      return (
        <div className="max-w-3xl space-y-4 leading-relaxed text-slate-600">
          {paragraphs(s.body).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      );

    case "list":
      return (
        <ul className="grid gap-3 sm:grid-cols-2">
          {s.items
            .filter((i) => i.trim())
            .map((item, i) => (
              <li key={i} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <span
                  className="flex size-6 shrink-0 items-center justify-center rounded-full"
                  style={{ background: accent, color: onAccent }}
                >
                  <Check className="size-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
        </ul>
      );

    case "phases":
      return (
        <ol>
          {s.phases
            .filter((p) => p.name.trim() || p.description.trim())
            .map((p, i) => (
              <li key={p.id} className="group flex gap-4">
                <div className="flex flex-col items-center">
                  <span
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-bold"
                    style={{ background: accent, color: onAccent }}
                  >
                    {i + 1}
                  </span>
                  <span className="w-px flex-1 bg-slate-200 group-last:hidden" />
                </div>
                <div className="mb-4 min-w-0 flex-1 rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{p.name || "Fase"}</h3>
                    {p.duration ? (
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                        {p.duration}
                      </span>
                    ) : null}
                  </div>
                  {p.description ? <p className="mt-2 text-slate-600">{p.description}</p> : null}
                </div>
              </li>
            ))}
        </ol>
      );

    case "pricing": {
      const items = s.items.filter(
        (i) => i.concept.trim() || i.detail.trim() || i.justification.trim() || i.amount
      );
      return (
        <>
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <ul className="divide-y divide-slate-100">
              {items.map((item) => (
                <li key={item.id} className="p-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-semibold text-slate-900">{item.concept || "Concepto"}</h3>
                    {s.showAmounts ? (
                      <span className="font-semibold tabular-nums text-slate-900">
                        {formatMoney(item.amount || 0, currency)}
                      </span>
                    ) : null}
                  </div>
                  {item.detail ? <p className="mt-1 text-slate-600">{item.detail}</p> : null}
                  {item.justification ? (
                    <p className="mt-3 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                      <span className="font-semibold text-slate-900">Por qué este valor: </span>
                      {item.justification}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
            {s.showAmounts ? (
              <div
                className="flex items-center justify-between gap-4 px-5 py-4 font-bold"
                style={{ background: accent, color: onAccent }}
              >
                <span>Total</span>
                <span className="text-xl tabular-nums">
                  {formatMoney(
                    s.items.reduce((acc, i) => acc + (Number(i.amount) || 0), 0),
                    currency
                  )}
                </span>
              </div>
            ) : null}
          </div>
          {s.notes ? <p className="mt-3 text-sm text-slate-500">{s.notes}</p> : null}
        </>
      );
    }
  }
}

export function ScopeShareView({ client, scope }: { client: Client; scope: ScopeDocument }) {
  const { accent, onAccent } = brandColors(scope.accent, "#2563eb");
  const sections = scope.sections.filter((s) => s.enabled);
  const title = scope.docTitle || "Alcance del Proyecto";
  const company = scope.company || "Propuesta";

  return (
    <ShareShell
      brand={company}
      nav={sections.map((s) => ({ id: `seccion-${s.id}`, label: s.title }))}
      pdfTitle={`${title} - Alcance`}
      pdfDocument={(ref) => <ScopePreview ref={ref} client={client} scope={scope} />}
      hero={
        <div style={{ background: accent, color: onAccent }}>
          <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-20">
            <p className="text-sm font-medium opacity-80">Propuesta para {client.name}</p>
            <h1 className="mt-3 max-w-3xl text-3xl font-bold tracking-tight text-balance sm:text-5xl">
              {title}
            </h1>
            {scope.quoteTotal != null ? (
              <div className="mt-8">
                <p className="text-sm opacity-80">Inversión total de la propuesta</p>
                <p className="text-3xl font-bold tabular-nums sm:text-4xl">
                  {formatMoney(scope.quoteTotal, scope.currency)}
                </p>
              </div>
            ) : null}
            <dl className="mt-10 flex flex-wrap gap-x-10 gap-y-4">
              <HeroFact label="Fecha" value={formatDate(scope.date)} />
              <HeroFact label="Versión" value={scope.version || "1.0"} />
              {scope.validity ? <HeroFact label="Validez" value={scope.validity} /> : null}
              {scope.preparedBy ? <HeroFact label="Preparado por" value={scope.preparedBy} /> : null}
            </dl>
          </div>
        </div>
      }
      footer={
        <>
          <p className="font-semibold text-slate-900">{company}</p>
          {scope.preparedBy ? <p>{scope.preparedBy}</p> : null}
          {scope.contact ? <p>{scope.contact}</p> : null}
        </>
      }
    >
      <div className="space-y-14">
        {sections.map((s) => (
          <section key={s.id} id={`seccion-${s.id}`} className="scroll-mt-32">
            <h2 className="mb-5 text-2xl font-bold tracking-tight text-slate-900">{s.title}</h2>
            {s.type !== "text" && s.intro ? (
              <p className="mb-5 max-w-3xl text-slate-600">{s.intro}</p>
            ) : null}
            <SectionBody section={s} currency={scope.currency} accent={accent} onAccent={onAccent} />
            <Tables tables={s.tables} />
          </section>
        ))}
      </div>
    </ShareShell>
  );
}
