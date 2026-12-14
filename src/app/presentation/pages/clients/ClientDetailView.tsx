"use client";

import Link from "next/link";
import { ArrowLeft, ClipboardList, FileText, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { avatarColor, initials } from "@/app/presentation/utils/clients/avatar";
import {
  calculateQuotationTotals,
  formatCurrency,
} from "@/app/presentation/utils/clients/quotation-totals";
import { fmtDate, todayIso } from "@/app/presentation/utils/format";
import type {
  Client,
  QuotationDocument,
  ScopeDocument,
} from "@/app/presentation/types/clients/types";
import { QuotationsTab } from "@/app/presentation/pages/clients/quotation/QuotationsTab";
import { ScopesTab } from "@/app/presentation/pages/clients/scope/ScopesTab";

interface ClientDetailViewProps {
  client: Client;
  quotations: QuotationDocument[];
  scopes: ScopeDocument[];
  onCreateQuotation: () => void;
  onImportQuotation: (raw: string) => void;
  onDeleteQuotation: (id: string) => void;
  onCreateScope: () => void;
  onImportScope: (raw: string) => void;
  onDeleteScope: (id: string) => void;
}

export function ClientDetailView({
  client,
  quotations,
  scopes,
  onCreateQuotation,
  onImportQuotation,
  onDeleteQuotation,
  onCreateScope,
  onImportScope,
  onDeleteScope,
}: ClientDetailViewProps) {
  const today = todayIso();
  const activeCount = quotations.filter((q) => !q.validUntil || q.validUntil >= today).length;
  const lastUpdate = [...quotations, ...scopes]
    .map((doc) => doc.updatedAt)
    .sort()
    .at(-1);

  const totalsByCurrency = new Map<string, number>();
  for (const q of quotations) {
    const { total } = calculateQuotationTotals(q.items, q.taxRate);
    totalsByCurrency.set(q.currency, (totalsByCurrency.get(q.currency) ?? 0) + total);
  }
  const quotedTotal =
    [...totalsByCurrency]
      .map(([currency, total]) => formatCurrency(total, currency))
      .join(" · ") || "—";

  return (
    <div className="flex w-full flex-col gap-6 pb-6">
      <div className="flex flex-col gap-3">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 w-fit text-muted-foreground"
          nativeButton={false}
          render={<Link href="/clients" />}
        >
          <ArrowLeft />
          Clientes
        </Button>

        <div className="flex items-center gap-4">
          <div
            className={`flex size-14 shrink-0 items-center justify-center rounded-full text-base font-semibold ${avatarColor(client.name)}`}
          >
            {initials(client.name)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-semibold tracking-tight">{client.name}</h1>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              {client.company && <span>{client.company}</span>}
              {client.email && (
                <a href={`mailto:${client.email}`} className="flex items-center gap-1.5 hover:text-foreground">
                  <Mail className="size-3.5" />
                  {client.email}
                </a>
              )}
              {client.phone && (
                <a href={`tel:${client.phone}`} className="flex items-center gap-1.5 hover:text-foreground">
                  <Phone className="size-3.5" />
                  {client.phone}
                </a>
              )}
              <span>Cliente desde {fmtDate(client.createdAt)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total cotizado" value={quotedTotal} />
        <Stat label="Cotizaciones vigentes" value={`${activeCount} de ${quotations.length}`} />
        <Stat label="Última actividad" value={fmtDate(lastUpdate)} />
      </div>

      <Tabs defaultValue="quotation" className="gap-4">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="quotation" className="flex-none px-3">
            <FileText />
            Cotizaciones
            <span className="text-xs tabular-nums text-muted-foreground">{quotations.length}</span>
          </TabsTrigger>
          <TabsTrigger value="scope" className="flex-none px-3">
            <ClipboardList />
            Alcances
            <span className="text-xs tabular-nums text-muted-foreground">{scopes.length}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="quotation">
          <QuotationsTab
            clientId={client.id}
            quotations={quotations}
            onCreate={onCreateQuotation}
            onImport={onImportQuotation}
            onDelete={onDeleteQuotation}
          />
        </TabsContent>
        <TabsContent value="scope">
          <ScopesTab
            clientId={client.id}
            scopes={scopes}
            onCreate={onCreateScope}
            onImport={onImportScope}
            onDelete={onDeleteScope}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border px-4 py-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}
