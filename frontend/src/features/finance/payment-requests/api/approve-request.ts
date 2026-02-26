import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  ApprovePaymentRequestInput,
  PaymentRequestResponse,
} from '../../types'
import { paymentRequestKeys } from './keys'

/**
 * ============================================================================
 * UPDATE PAYMENT REQUEST STATUS (Workflow transition)
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update payment request status
 * PATCH /payment-requests/:id/status
 */
export const updatePaymentRequestStatus = async (
  id: string,
  data: ApprovePaymentRequestInput,
): Promise<PaymentRequestResponse> => {
  return apiClient.patch(`/payment-requests/${id}/status`, data)
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: updateStatus } = useUpdatePaymentRequestStatus()
 * updateStatus({ id: 'request-id', data: { status: 'MANAGER_APPROVED', note: '...' } })
 */
export const useUpdatePaymentRequestStatus = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string
      data: ApprovePaymentRequestInput
    }) => updatePaymentRequestStatus(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: paymentRequestKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: paymentRequestKeys.detail(variables.id),
      })

      const status = variables.data.status
      let message = 'Đã cập nhật trạng thái'

      if (status === 'REJECTED') {
        message = 'Đã từ chối yêu cầu thanh toán'
      } else if (status === 'PAID') {
        message = 'Đã xác nhận thanh toán'
      } else if (
        [
          'MANAGER_APPROVED',
          'ACCOUNTANT_APPROVED',
          'DIRECTOR_APPROVED',
        ].includes(status)
      ) {
        message = 'Đã duyệt yêu cầu thanh toán'
      }

      toast.success(message)
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xử lý yêu cầu')
    },
  })
}

/**
 * Legacy hook for backward compatibility
 * @deprecated Use useUpdatePaymentRequestStatus instead
 */
export const useApprovePaymentRequest = useUpdatePaymentRequestStatus
