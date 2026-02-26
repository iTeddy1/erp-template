import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { PaymentRequestResponse } from '../../types'
import { paymentRequestKeys } from './keys'

/**
 * ============================================================================
 * EXPORT PAYMENT REQUEST TO EXCEL
 * ============================================================================
 */

/**
 * Export payment request to Excel
 * GET /payment-requests/:id/export
 * Returns a blob for download
 */
export const exportPaymentRequestExcel = async (id: string): Promise<Blob> => {
  const response = await apiClient.get(`/payment-requests/${id}/export`, {
    responseType: 'blob',
  })
  return response as unknown as Blob
}

/**
 * Hook to export payment request to Excel
 */
export const useExportPaymentRequestExcel = () => {
  return useMutation({
    mutationFn: exportPaymentRequestExcel,
    onSuccess: (blob, id) => {
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      const timestamp = new Date().toISOString().slice(0, 10)
      link.download = `DNTT_${id}_${timestamp}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
      toast.success('Xuất file thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xuất file')
    },
  })
}

/**
 * ============================================================================
 * ADD FILES TO PAYMENT REQUEST
 * ============================================================================
 */

/**
 * Add files to existing payment request
 * POST /payment-requests/:id/files
 */
export const addPaymentRequestFiles = async ({
  id,
  files,
}: {
  id: string
  files: File[]
}): Promise<PaymentRequestResponse> => {
  const formData = new FormData()
  for (const file of files) {
    formData.append('files', file)
  }

  return apiClient.post(`/payment-requests/${id}/files`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * Hook to add files to payment request
 */
export const useAddPaymentRequestFiles = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addPaymentRequestFiles,
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: paymentRequestKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: paymentRequestKeys.lists() })
      toast.success('Thêm file thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi thêm file')
    },
  })
}

/**
 * ============================================================================
 * DELETE FILE FROM PAYMENT REQUEST
 * ============================================================================
 */

/**
 * Delete a file from payment request
 * DELETE /payment-requests/:id/files/:fileId
 */
export const deletePaymentRequestFile = async ({
  paymentRequestId,
  fileId,
}: {
  paymentRequestId: string
  fileId: string
}): Promise<void> => {
  return apiClient.delete(
    `/payment-requests/${paymentRequestId}/files/${fileId}`,
  )
}

/**
 * Hook to delete file from payment request
 */
export const useDeletePaymentRequestFile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePaymentRequestFile,
    onSuccess: (_, { paymentRequestId }) => {
      queryClient.invalidateQueries({
        queryKey: paymentRequestKeys.detail(paymentRequestId),
      })
      queryClient.invalidateQueries({ queryKey: paymentRequestKeys.lists() })
      toast.success('Xóa file thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa file')
    },
  })
}
