import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { CreatePartnerInput, CreatePartnerResponse } from '../types'
import { partnerKeys } from './keys'

/**
 * ============================================================================
 * CREATE PARTNER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create new partner
 * POST /partners
 */
export const createPartner = async (
  data: CreatePartnerInput,
): Promise<CreatePartnerResponse> => {
  return apiClient.post('/partners', data)
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: createPartner, isPending } = useCreatePartner()
 * createPartner({ name, taxCode, address, type })
 */
export const useCreatePartner = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createPartner,
    onSuccess: () => {
      // Invalidate all partner list queries to refetch
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() })
      toast.success('Tạo nhà cung cấp/chủ đầu tư thành công')
    },
    onError: (error: any) => {
      toast.error(
        error?.message || 'Có lỗi xảy ra khi tạo nhà cung cấp/chủ đầu tư',
      )
    },
  })
}
