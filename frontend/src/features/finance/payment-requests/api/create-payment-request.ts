import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  CreatePaymentRequestInput,
  PaymentRequestResponse,
} from '../../types'
import { paymentRequestKeys } from './keys'

/**
 * ============================================================================
 * CREATE PAYMENT REQUEST
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create new payment request with files
 * POST /payment-requests (multipart/form-data)
 */
export const createPaymentRequest = async (
  data: CreatePaymentRequestInput,
): Promise<PaymentRequestResponse> => {
  const formData = new FormData()

  // Append form fields
  formData.append('projectId', data.projectId)
  formData.append('partnerId', data.partnerId)
  formData.append('amount', String(data.amount))
  formData.append('content', data.content)
  formData.append('status', data.status)
  formData.append('invoiceId', data.invoiceId)

  // Append multiple files
  if (data.files && data.files.length > 0) {
    for (const file of data.files) {
      formData.append('files', file)
    }
  }

  return apiClient.post('/payment-requests', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: createPaymentRequest, isPending } = useCreatePaymentRequest()
 * createPaymentRequest({ projectId, partnerId, amount, content, files })
 */
export const useCreatePaymentRequest = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPaymentRequest,
    onSuccess: () => {
      // Invalidate all payment request list queries to refetch
      queryClient.invalidateQueries({ queryKey: paymentRequestKeys.lists() })
      toast.success('Tạo yêu cầu thanh toán thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tạo yêu cầu thanh toán')
    },
  })
}
