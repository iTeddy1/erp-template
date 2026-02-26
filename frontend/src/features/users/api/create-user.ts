import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  CreateUserInput,
  CreateUserResponse,
  UpdateUserInput,
} from '../types'
import { userKeys } from './keys'

/**
 * ============================================================================
 * CREATE USER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create new user
 * POST /users
 */
export const createUser = async (
  data: CreateUserInput,
): Promise<CreateUserResponse> => {
  return apiClient.post('/users', data)
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: createUser, isPending } = useCreateUser()
 * createUser({ name, email, password, roleId })
 */
export const useCreateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      // Invalidate all user list queries to refetch
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      toast.success('Tạo người dùng thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tạo người dùng')
    },
  })
}

/**
 * ============================================================================
 * UPDATE USER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update user
 * PATCH /users/:id
 */
export const updateUser = async (id: string, data: UpdateUserInput) => {
  return apiClient.patch(`/users/${id}`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserInput }) =>
      updateUser(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      queryClient.invalidateQueries({ queryKey: userKeys.detail(variables.id) })
      toast.success('Cập nhật người dùng thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật người dùng')
    },
  })
}

/**
 * ============================================================================
 * DELETE USER
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete user
 * DELETE /users/:id
 */
export const deleteUser = async (id: string) => {
  return apiClient.delete(`/users/${id}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.lists() })
      toast.success('Xóa người dùng thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa người dùng')
    },
  })
}
