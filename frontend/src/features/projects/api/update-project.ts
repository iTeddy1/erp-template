import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { ProjectResponse, UpdateProjectInput } from '../types'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * UPDATE PROJECT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update project
 * PATCH /projects/:id
 */
export const updateProject = async (
  id: string,
  data: UpdateProjectInput,
): Promise<ProjectResponse> => {
  return apiClient.patch(`/projects/${id}`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdateProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateProjectInput }) =>
      updateProject(id, data),
    onSuccess: (_, variables) => {
      // Invalidate both list and detail queries
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() })
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.id),
      })
      toast.success('Cập nhật dự án thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật dự án')
    },
  })
}
