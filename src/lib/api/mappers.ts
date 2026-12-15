import type { Client, QuotationDocument, ScopeDocument } from '@/app/presentation/types/clients/types'
import type { CompanyProfile } from '@/app/presentation/types/profile/types'
import type { ApiKey } from '@/app/presentation/types/api-keys/types'

type Raw = Record<string, unknown>

export function mapClient(r: Raw): Client {
  return {
    id: String(r.id),
    name: r.name as string,
    company: r.company as string | undefined,
    email: r.email as string | undefined,
    phone: r.phone as string | undefined,
    createdAt: r.created_at as string,
  }
}

export function mapProfile(r: Raw): CompanyProfile & { id: number; updatedAt: string } {
  return {
    id: r.id as number,
    name: (r.name as string) ?? '',
    logo: r.logo as string | null,
    brandColor: (r.brand_color as string) ?? '#111827',
    preparedBy: (r.prepared_by as string) ?? '',
    contact: (r.contact as string) ?? '',
    updatedAt: r.updated_at as string,
  }
}

export function mapApiKey(r: Raw): ApiKey {
  return {
    id: String(r.id),
    name: r.name as string,
    lastFour: r.last_four as string,
    expiresAt: (r.expires_at as string | null) ?? null,
    lastUsedAt: (r.last_used_at as string | null) ?? null,
    createdAt: r.created_at as string,
  }
}

export function mapQuotation(r: Raw): QuotationDocument {
  return {
    id: String(r.id),
    clientId: String(r.client_id),
    number: r.number as string,
    date: (r.date as string) ?? '',
    validUntil: (r.valid_until as string) ?? '',
    currency: (r.currency as string) ?? 'MXN',
    issuer: (r.issuer as QuotationDocument['issuer']) ?? { name: '', logo: null, brandColor: '#111827' },
    preparedBy: (r.prepared_by as string) ?? '',
    items: (r.items as QuotationDocument['items']) ?? [],
    notes: (r.notes as string) ?? '',
    terms: (r.terms as string) ?? '',
    taxRate: (r.tax_rate as number) ?? 0,
    shareToken: r.share_token ? String(r.share_token) : undefined,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

export function mapScope(r: Raw): ScopeDocument {
  return {
    id: String(r.id),
    clientId: String(r.client_id),
    docTitle: (r.doc_title as string) ?? '',
    company: (r.company as string) ?? '',
    preparedBy: (r.prepared_by as string) ?? '',
    contact: (r.contact as string) ?? '',
    date: (r.date as string) ?? '',
    version: (r.version as string) ?? '',
    validity: (r.validity as string) ?? '',
    currency: (r.currency as string) ?? 'USD',
    accent: (r.accent as string) ?? '',
    quoteTotal: r.quote_total as number | null,
    sections: (r.sections as ScopeDocument['sections']) ?? [],
    shareToken: r.share_token ? String(r.share_token) : undefined,
    createdAt: r.created_at as string,
    updatedAt: r.updated_at as string,
  }
}

export function quotationToBody(doc: Partial<QuotationDocument>) {
  return {
    number: doc.number,
    date: doc.date,
    valid_until: doc.validUntil,
    currency: doc.currency,
    prepared_by: doc.preparedBy,
    notes: doc.notes,
    terms: doc.terms,
    tax_rate: doc.taxRate,
    issuer: doc.issuer,
    items: doc.items,
  }
}

export function scopeToBody(doc: Partial<ScopeDocument>) {
  return {
    doc_title: doc.docTitle,
    company: doc.company,
    prepared_by: doc.preparedBy,
    contact: doc.contact,
    date: doc.date,
    version: doc.version,
    validity: doc.validity,
    currency: doc.currency,
    accent: doc.accent,
    quote_total: doc.quoteTotal,
    sections: doc.sections,
  }
}
