"use client";

import { use, useEffect, useState } from "react";
import { QuotationPreview } from "@/app/presentation/pages/clients/quotation/QuotationPreview";
import { ScopePreview } from "@/app/presentation/pages/clients/scope/ScopePreview";
import { mapQuotation, mapScope, mapClient } from "@/lib/api/mappers";
import type { Client, QuotationDocument, ScopeDocument } from "@/app/presentation/types/clients/types";
import { PageSkeleton } from "@/app/presentation/pages/shared/PageSkeleton";
import { NotFoundMessage } from "@/app/presentation/pages/shared/NotFoundMessage";

type ShareData =
  | { type: "quotation"; document: QuotationDocument; client: Client }
  | { type: "scope"; document: ScopeDocument; client: Client };

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000";

async function fetchShare(token: string): Promise<ShareData | null> {
  const res = await fetch(`${BASE}/api/v1/shares/${token}`);
  if (!res.ok) return null;
  const data = await res.json();
  const client = mapClient(data.client);
  if (data.type === "quotation") {
    return { type: "quotation", document: mapQuotation(data.document), client };
  }
  return { type: "scope", document: mapScope(data.document), client };
}

export default function SharePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [data, setData] = useState<ShareData | null | "loading">("loading");

  useEffect(() => {
    fetchShare(token).then(setData);
  }, [token]);

  if (data === "loading") return <PageSkeleton />;

  if (!data) {
    return (
      <NotFoundMessage
        title="Documento no encontrado"
        description="El enlace puede haber expirado o no ser válido."
        href="/"
        linkLabel="Ir al inicio"
      />
    );
  }

  if (data.type === "quotation") {
    return (
      <div className="flex justify-center py-8">
        <QuotationPreview client={data.client} quotation={data.document} />
      </div>
    );
  }

  return (
    <div className="flex justify-center py-8">
      <ScopePreview client={data.client} scope={data.document} />
    </div>
  );
}
