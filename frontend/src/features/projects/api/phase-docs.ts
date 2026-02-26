import { apiClient } from '@/lib/api-client'
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import type { PhaseDocResponse, PhaseDocsResponse } from '../types'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * PHASE DOCS API
 * Phase Documents with File Upload support
 * ============================================================================
 */

/**
 * Query Keys for Phase Docs
 */
export const phaseDocKeys = {
  all: ['phase-docs'] as const,
  byProject: (projectId: string) =>
    [...phaseDocKeys.all, 'project', projectId] as const,
  byPhase: (projectId: string, phaseId: string) =>
    [...phaseDocKeys.byProject(projectId), 'phase', phaseId] as const,
  detail: (docId: string) => [...phaseDocKeys.all, 'detail', docId] as const,
}

/**
 * ============================================================================
 * GET PHASE DOCS
 * ============================================================================
 */

/**
 * Get all phase docs for a project
 * GET /projects/:projectId/phase-docs
 */
export const getPhaseDocsByProject = async (
  projectId: string,
): Promise<PhaseDocsResponse> => {
  return apiClient.get(`/projects/${projectId}/phase-docs`)
}

/**
 * Get all phase docs for a specific phase
 * GET /projects/:projectId/phases/:phaseId/docs
 */
export const getPhaseDocsByPhase = async (
  projectId: string,
  phaseId: string,
): Promise<PhaseDocsResponse> => {
  return apiClient.get(`/projects/${projectId}/phases/${phaseId}/docs`)
}

/**
 * Query Options - By Project
 */
export const getPhaseDocsByProjectQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: phaseDocKeys.byProject(projectId),
    queryFn: () => getPhaseDocsByProject(projectId),
    enabled: !!projectId,
  })

/**
 * Query Options - By Phase
 */
export const getPhaseDocsByPhaseQueryOptions = (
  projectId: string,
  phaseId: string,
) =>
  queryOptions({
    queryKey: phaseDocKeys.byPhase(projectId, phaseId),
    queryFn: () => getPhaseDocsByPhase(projectId, phaseId),
    enabled: !!projectId && !!phaseId,
  })

/**
 * React Query Hook - By Project
 */
export const usePhaseDocsByProject = (projectId: string) => {
  return useQuery(getPhaseDocsByProjectQueryOptions(projectId))
}

/**
 * React Query Hook - By Phase
 */
export const usePhaseDocsByPhase = (projectId: string, phaseId: string) => {
  return useQuery(getPhaseDocsByPhaseQueryOptions(projectId, phaseId))
}

/**
 * ============================================================================
 * CREATE PHASE DOC (File Upload)
 * ============================================================================
 */

/**
 * Create phase doc with file upload
 * POST /projects/:projectId/phases/:phaseId/docs
 * Content-Type: multipart/form-data
 */
export const createPhaseDoc = async (
  projectId: string,
  phaseId: string,
  formData: FormData,
): Promise<PhaseDocResponse> => {
  return apiClient.post(
    `/projects/${projectId}/phases/${phaseId}/docs`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )
}

/**
 * React Query Mutation Hook - Create Phase Doc
 */
export const useCreatePhaseDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      phaseId,
      formData,
    }: {
      projectId: string
      phaseId: string
      formData: FormData
    }) => createPhaseDoc(projectId, phaseId, formData),
    onSuccess: (_, variables) => {
      // Invalidate phase docs queries
      queryClient.invalidateQueries({
        queryKey: phaseDocKeys.byProject(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: phaseDocKeys.byPhase(variables.projectId, variables.phaseId),
      })
      // Also invalidate project detail
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      toast.success('Tải lên tài liệu thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi tải lên tài liệu')
    },
  })
}

/**
 * ============================================================================
 * UPDATE PHASE DOC (Metadata only)
 * ============================================================================
 */

/**
 * Update phase doc metadata
 * PATCH /phase-docs/:docId
 */
export const updatePhaseDoc = async (
  docId: string,
  data: { name?: string; description?: string; status?: string },
): Promise<PhaseDocResponse> => {
  return apiClient.patch(`/phase-docs/${docId}`, data)
}

/**
 * React Query Mutation Hook - Update Phase Doc
 */
export const useUpdatePhaseDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      docId,
      projectId,
      data,
    }: {
      docId: string
      projectId: string
      data: { name?: string; description?: string; status?: string }
    }) => updatePhaseDoc(docId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: phaseDocKeys.byProject(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      toast.success('Cập nhật tài liệu thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi cập nhật tài liệu')
    },
  })
}

/**
 * ============================================================================
 * REPLACE PHASE DOC FILE
 * ============================================================================
 */

/**
 * Replace phase doc file
 * PUT /phase-docs/:docId/file
 */
export const replacePhaseDocFile = async (
  docId: string,
  formData: FormData,
): Promise<PhaseDocResponse> => {
  return apiClient.put(`/phase-docs/${docId}/file`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
}

/**
 * React Query Mutation Hook - Replace File
 */
export const useReplacePhaseDocFile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      docId,
      projectId,
      formData,
    }: {
      docId: string
      projectId: string
      formData: FormData
    }) => replacePhaseDocFile(docId, formData),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: phaseDocKeys.byProject(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      toast.success('Thay thế file thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi thay thế file')
    },
  })
}

/**
 * ============================================================================
 * DELETE PHASE DOC
 * ============================================================================
 */

/**
 * Delete phase doc
 * DELETE /phase-docs/:docId
 */
export const deletePhaseDoc = async (docId: string): Promise<void> => {
  return apiClient.delete(`/phase-docs/${docId}`)
}

/**
 * React Query Mutation Hook - Delete Phase Doc
 */
export const useDeletePhaseDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ docId }: { docId: string; projectId: string }) =>
      deletePhaseDoc(docId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: phaseDocKeys.byProject(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      toast.success('Xóa tài liệu thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa tài liệu')
    },
  })
}
