import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  CreatePartnerAccountInput,
  PartnerAccountResponse,
  UpdatePartnerAccountInput,
} from '../types'
import { partnerKeys } from './keys'

/**
 * ============================================================================
 * CREATE PARTNER ACCOUNT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create partner account
 * POST /partners/:partnerId/accounts
 */
export const createPartnerAccount = async (
  partnerId: string,
  data: CreatePartnerAccountInput,
): Promise<PartnerAccountResponse> => {
  return apiClient.post(`/partners/${partnerId}/accounts`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useCreatePartnerAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      partnerId,
      data,
    }: {
      partnerId: string
      data: CreatePartnerAccountInput
    }) => createPartnerAccount(partnerId, data),
    onSuccess: (_, variables) => {
      // Invalidate partner detail to refetch with updated accounts
      queryClient.invalidateQueries({
        queryKey: partnerKeys.detail(variables.partnerId),
      })
      toast.success('Thêm tài khoản thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi thêm tài khoản')
    },
  })
}

/**
 * ============================================================================
 * UPDATE PARTNER ACCOUNT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update partner account
 * PATCH /partners/:partnerId/accounts/:accountId
 */
export const updatePartnerAccount = async (
  partnerId: string,
  accountId: string,
  data: UpdatePartnerAccountInput,
): Promise<PartnerAccountResponse> => {
  return apiClient.patch(`/partners/${partnerId}/accounts/${accountId}`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdatePartnerAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      partnerId,
      accountId,
      data,
    }: {
      partnerId: string
      accountId: string
      data: UpdatePartnerAccountInput
    }) => updatePartnerAccount(partnerId, accountId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: partnerKeys.detail(variables.partnerId),
      })
      toast.success('Cập nhật tài khoản thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật tài khoản')
    },
  })
}

/**
 * ============================================================================
 * DELETE PARTNER ACCOUNT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete partner account
 * DELETE /partners/:partnerId/accounts/:accountId
 */
export const deletePartnerAccount = async (
  partnerId: string,
  accountId: string,
) => {
  return apiClient.delete(`/partners/${partnerId}/accounts/${accountId}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeletePartnerAccount = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      partnerId,
      accountId,
    }: {
      partnerId: string
      accountId: string
    }) => deletePartnerAccount(partnerId, accountId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: partnerKeys.detail(variables.partnerId),
      })
      toast.success('Xóa tài khoản thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa tài khoản')
    },
  })
}
