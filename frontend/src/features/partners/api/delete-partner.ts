import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { partnerKeys } from './keys'

/**
 * ============================================================================
 * DELETE PARTNER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete partner
 * DELETE /partners/:id
 */
export const deletePartner = async (id: string) => {
  return apiClient.delete(`/partners/${id}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeletePartner = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deletePartner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: partnerKeys.lists() })
      toast.success('Xóa nhà cung cấp/chủ đầu tư thành công')
    },
    onError: (error: any) => {
      toast.error(
        error?.message || 'Có lỗi xảy ra khi xóa nhà cung cấp/chủ đầu tư',
      )
    },
  })
}
