import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { CreateInvoiceInput, InvoiceResponse } from '../../types'
import { invoiceKeys } from './keys'

/**
 * ============================================================================
 * CREATE INVOICE
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create new invoice
 * POST /invoices
 */
export const createInvoice = async (
  data: CreateInvoiceInput,
): Promise<InvoiceResponse> => {
  // If there's a file, send as FormData, otherwise JSON
  if (data.attachment instanceof File) {
    const formData = new FormData()

    // Append all fields to FormData
    formData.append('direction', data.direction)
    formData.append('projectId', data.projectId)
    formData.append('partnerId', data.partnerId)
    formData.append('invoiceNumber', data.invoiceNumber)
    formData.append('issueDate', data.issueDate)
    formData.append('amount', String(data.amount))
    formData.append('vatRate', String(data.vatRate))
    formData.append('status', data.status)
    formData.append('file', data.attachment)

    return apiClient.post('/invoices', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  // No file - send as JSON
  const { attachment: _attachment, ...jsonData } = data
  return apiClient.post('/invoices', jsonData)
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: createInvoice, isPending } = useCreateInvoice()
 * createInvoice({ partnerId, projectId, invoiceNumber, ... })
 */
export const useCreateInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createInvoice,
    onSuccess: () => {
      // Invalidate all invoice list queries to refetch
      queryClient.invalidateQueries({
        queryKey: invoiceKeys.lists(),
        exact: false,
      })
      queryClient.invalidateQueries({
        queryKey: invoiceKeys.allInvoices(),
        exact: false,
      })

      toast.success('Tạo hóa đơn thành công')
    },
    onError: (error: any) => {
      toast.error(error?.errors[0].message || 'Có lỗi xảy ra khi tạo hóa đơn')
    },
  })
}
