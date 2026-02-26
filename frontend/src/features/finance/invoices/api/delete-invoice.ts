import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { invoiceKeys } from './keys'

/**
 * ============================================================================
 * DELETE INVOICE
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete invoice
 * DELETE /invoices/:id
 */
export const deleteInvoice = async (id: string) => {
  return apiClient.delete(`/invoices/${id}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeleteInvoice = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteInvoice,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: invoiceKeys.lists() })
      toast.success('Xóa hóa đơn thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa hóa đơn')
    },
  })
}
