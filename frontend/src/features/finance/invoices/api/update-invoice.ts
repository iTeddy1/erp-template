import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { InvoiceResponse, UpdateInvoiceInput } from '../../types'
import { invoiceKeys } from './keys'

/**
 * ============================================================================
 * UPDATE INVOICE
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update invoice
 * PATCH /invoices/:id
 */
export const updateInvoice = async (
  id: string,
  data: UpdateInvoiceInput,
): Promise<InvoiceResponse> => {
  // If there's a file, send as FormData, otherwise JSON
  if (data.attachment instanceof File) {
    const formData = new FormData()

    // Append all fields to FormData (only include defined fields)
    if (data.direction) formData.append('direction', data.direction)
    if (data.projectId) formData.append('projectId', data.projectId)
    if (data.partnerId) formData.append('partnerId', data.partnerId)
    if (data.invoiceNumber) formData.append('invoiceNumber', data.invoiceNumber)
    if (data.issueDate) formData.append('issueDate', data.issueDate)
    if (data.amount !== undefined)
      formData.append('amount', String(data.amount))
    if (data.vatRate !== undefined)
      formData.append('vatRate', String(data.vatRate))
    if (data.status) formData.append('status', data.status)
    formData.append('file', data.attachment)

    return apiClient.patch(`/invoices/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  }

  // No file - send as JSON
  const { attachment: _attachment, ...jsonData } = data
  return apiClient.patch(`/invoices/${id}`, jsonData)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdateInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateInvoiceInput }) =>
      updateInvoice(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: invoiceKeys.detail(variables.id),
      })
      toast.success('Cập nhật hóa đơn thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật hóa đơn')
    },
  })
}
