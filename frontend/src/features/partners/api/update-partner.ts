import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { PartnerResponse, UpdatePartnerInput } from '../types'
import { partnerKeys } from './keys'

/**
 * ============================================================================
 * UPDATE PARTNER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update partner
 * PATCH /partners/:id
 */
export const updatePartner = async (
  id: string,
  data: UpdatePartnerInput,
): Promise<PartnerResponse> => {
  return apiClient.patch(`/partners/${id}`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdatePartner = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePartnerInput }) =>
      updatePartner(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: partnerKeys.detail(variables.id),
      })
      toast.success('Cập nhật nhà cung cấp/chủ đầu tư thành công')
    },
    onError: (error: any) => {
      toast.error(
        error?.message || 'Có lỗi xảy ra khi cập nhật nhà cung cấp/chủ đầu tư',
      )
    },
  })
}
