import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { CreateProjectInput, ProjectResponse } from '../types'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * CREATE PROJECT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create new project
 * POST /projects
 * Note: Backend automatically creates 4 phases
 */
export const createProject = async (
  data: CreateProjectInput,
): Promise<ProjectResponse> => {
  return apiClient.post('/projects', data)
}

/**
 * 2. React Query Mutation Hook
 * Usage:
 * const { mutate: createProject, isPending } = useCreateProject()
 * createProject({ code, name, investorName, totalValue, startDate, endDate })
 */
export const useCreateProject = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      // Invalidate all project list queries to refetch
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() })
      toast.success('Tạo dự án thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tạo dự án')
    },
  })
}
