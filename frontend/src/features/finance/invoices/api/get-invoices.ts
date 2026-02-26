import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  Invoice,
  InvoiceGroup,
  InvoiceResponse,
  InvoicesQueryParams,
  InvoicesResponse,
} from '../../types'
import { invoiceKeys } from './keys'

/**
 * 1. Pure Axios function - Fetch invoices with pagination and filters
 * GET /invoices
 */
export const getInvoices = async (
  params: InvoicesQueryParams = {},
): Promise<InvoicesResponse> => {
  return apiClient.get('/invoices', { params })
}

/**
 * 2. Query Options - For prefetching and route loaders
 */
export const getInvoicesQueryOptions = (params: InvoicesQueryParams = {}) =>
  queryOptions({
    queryKey: invoiceKeys.list(params),
    queryFn: () => getInvoices(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 */
export const useInvoices = (params: InvoicesQueryParams = {}) => {
  return useQuery(getInvoicesQueryOptions(params))
}

/**
 * Helper function to group invoices by project
 */
export const groupInvoicesByProject = (invoices: Invoice[]): InvoiceGroup[] => {
  const grouped = new Map<string, InvoiceGroup>()

  invoices.forEach((invoice) => {
    const projectId = invoice.projectId || 'no-project'
    const projectCode = invoice.project?.code || 'N/A'
    const projectName = invoice.project?.name || 'Không có dự án'

    if (!grouped.has(projectId)) {
      grouped.set(projectId, {
        projectId,
        projectCode,
        projectName,
        invoices: [],
        totalRevenue: 0,
        totalExpense: 0,
      })
    }

    const group = grouped.get(projectId)!
    group.invoices.push(invoice)

    if (invoice.direction === 'OUT') {
      group.totalRevenue += invoice.totalAmount || 0
    } else {
      group.totalExpense += invoice.totalAmount || 0
    }
  })

  // Sort by project code
  return Array.from(grouped.values()).sort((a, b) =>
    a.projectCode.localeCompare(b.projectCode),
  )
}

/**
 * ============================================================================
 * GET INVOICE BY ID
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get single invoice by ID
 * GET /invoices/:id
 */
export const getInvoice = async (id: string): Promise<InvoiceResponse> => {
  return apiClient.get(`/invoices/${id}`)
}

/**
 * 2. Query Options
 */
export const getInvoiceQueryOptions = (id: string) =>
  queryOptions({
    queryKey: invoiceKeys.detail(id),
    queryFn: () => getInvoice(id),
    enabled: !!id,
  })

/**
 * 3. React Query Hook
 * Usage: const { data } = useInvoice('invoice-id')
 */
export const useInvoice = (id: string) => {
  return useQuery(getInvoiceQueryOptions(id))
}
