import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * DELETE PROJECT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete project
 * DELETE /projects/:id
 */
export const deleteProject = async (id: string) => {
  return apiClient.delete(`/projects/${id}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeleteProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() })
      toast.success('Xóa dự án thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa dự án')
    },
  })
}
