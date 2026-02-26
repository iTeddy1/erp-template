import type { InvoicesQueryParams } from '../../types'

/**
 * Invoice Query Keys Factory
 * Centralized cache key management for invoices
 */
export const invoiceKeys = {
  root: ['invoices'] as const,
  lists: () => [...invoiceKeys.root, 'list'] as const,
  list: (params: InvoicesQueryParams) =>
    [...invoiceKeys.lists(), params] as const,
  allInvoices: () => [...invoiceKeys.root, 'all'] as const,
  all: (params: InvoicesQueryParams) =>
    [...invoiceKeys.allInvoices(), params] as const,
  details: () => [...invoiceKeys.root, 'detail'] as const,
  detail: (id: string) => [...invoiceKeys.details(), id] as const,
}
