import { apiClient } from '@/lib/api-client'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  BulkDeleteDocsResponse,
  BulkDeleteProjectDocsInput,
  CreateProjectDocInput,
  GenerateDocInput,
  GenerateDocResponse,
  InitDocsResponse,
  ProjectDocResponse,
  ReorderDocsResponse,
  ReorderProjectDocsInput,
  UpdateProjectDocInput,
  UploadFileResponse,
  UploadTemplateResponse,
} from '../types'
import { docKeys } from './keys'

/**
 * ============================================================================
 * INITIALIZE PROJECT DOCS
 * ============================================================================
 */

/**
 * Initialize project docs from all standard docs
 * POST /projects/:projectId/init-docs
 */
export const initProjectDocs = async (
  projectId: string,
): Promise<InitDocsResponse> => {
  return apiClient.post(`/projects/${projectId}/init-docs`)
}

/**
 * Hook to initialize project docs
 */
export const useInitProjectDocs = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: initProjectDocs,
    onSuccess: (data, projectId) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(projectId),
      })
      toast.success(`Đã khởi tạo ${data.data?.created || 0} hồ sơ`)
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi khởi tạo hồ sơ')
    },
  })
}

/**
 * ============================================================================
 * UPDATE PROJECT DOC
 * ============================================================================
 */

interface UpdateProjectDocParams {
  projectId: string
  docId: string
  data: UpdateProjectDocInput
}

/**
 * Update project doc metadata
 * PATCH /projects/:projectId/docs/:docId
 */
export const updateProjectDoc = async ({
  projectId,
  docId,
  data,
}: UpdateProjectDocParams): Promise<ProjectDocResponse> => {
  return apiClient.patch(`/projects/${projectId}/docs/${docId}`, data)
}

/**
 * Hook to update project doc
 */
export const useUpdateProjectDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: updateProjectDoc,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
    },
  })
}

/**
 * ============================================================================
 * GENERATE DOCUMENT FROM TEMPLATE
 * ============================================================================
 */

interface GenerateDocParams {
  projectId: string
  docId: string
  data?: GenerateDocInput
}

/**
 * Generate Word document from template
 * POST /projects/:projectId/docs/:docId/generate
 */
export const generateDocument = async ({
  projectId,
  docId,
  data = {},
}: GenerateDocParams): Promise<GenerateDocResponse> => {
  return apiClient.post(`/projects/${projectId}/docs/${docId}/generate`, data)
}

/**
 * Hook to generate document
 */
export const useGenerateDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: generateDocument,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
    },
  })
}

/**
 * ============================================================================
 * UPLOAD FILE
 * ============================================================================
 */

interface UploadFileParams {
  projectId: string
  docId: string
  file: File
}

/**
 * Upload file for project doc
 * POST /projects/:projectId/docs/:docId/upload
 */
export const uploadFile = async ({
  projectId,
  docId,
  file,
}: UploadFileParams): Promise<UploadFileResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  return apiClient.post(
    `/projects/${projectId}/docs/${docId}/upload`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )
}

/**
 * Hook to upload file
 */
export const useUploadFile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadFile,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
    },
  })
}

/**
 * ============================================================================
 * EXPORT EXCEL
 * ============================================================================
 */

/**
 * Export Excel file with all project docs
 * GET /projects/:projectId/docs/export-excel
 */
export const exportExcel = async (projectId: string): Promise<Blob> => {
  const response = await apiClient.get(
    `/projects/${projectId}/docs/export-excel`,
    {
      responseType: 'blob',
    },
  )
  // Note: apiClient interceptor returns response.data, but for blob we need special handling
  return response as unknown as Blob
}

/**
 * Hook to export Excel
 */
export const useExportExcel = () => {
  return useMutation({
    mutationFn: exportExcel,
    onSuccess: (blob, projectId) => {
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `HoSo_${projectId}_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    },
  })
}

/**
 * ============================================================================
 * CREATE PROJECT DOC (New flexible row)
 * ============================================================================
 */

interface CreateProjectDocParams {
  projectId: string
  data?: CreateProjectDocInput
}

/**
 * Create a new project doc row
 * POST /projects/:projectId/docs
 */
export const createProjectDoc = async ({
  projectId,
  data = {},
}: CreateProjectDocParams): Promise<ProjectDocResponse> => {
  return apiClient.post(`/projects/${projectId}/docs`, data)
}

/**
 * Hook to create project doc
 */
export const useCreateProjectDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createProjectDoc,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
      toast.success('Đã thêm dòng mới')
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi thêm dòng')
    },
  })
}

/**
 * ============================================================================
 * DELETE PROJECT DOC
 * ============================================================================
 */

interface DeleteProjectDocParams {
  projectId: string
  docId: string
}

/**
 * Delete a project doc row
 * DELETE /projects/:projectId/docs/:docId
 */
export const deleteProjectDoc = async ({
  projectId,
  docId,
}: DeleteProjectDocParams): Promise<void> => {
  return apiClient.delete(`/projects/${projectId}/docs/${docId}`)
}

/**
 * Hook to delete project doc
 */
export const useDeleteProjectDoc = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteProjectDoc,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
      toast.success('Đã xóa dòng')
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi xóa dòng')
    },
  })
}

/**
 * ============================================================================
 * BULK DELETE PROJECT DOCS
 * ============================================================================
 */

interface BulkDeleteProjectDocsParams {
  projectId: string
  data: BulkDeleteProjectDocsInput
}

/**
 * Bulk delete project docs
 * POST /projects/:projectId/docs/bulk-delete
 */
export const bulkDeleteProjectDocs = async ({
  projectId,
  data,
}: BulkDeleteProjectDocsParams): Promise<BulkDeleteDocsResponse> => {
  return apiClient.post(`/projects/${projectId}/docs/bulk-delete`, data)
}

/**
 * Hook to bulk delete project docs
 */
export const useBulkDeleteProjectDocs = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: bulkDeleteProjectDocs,
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
      toast.success(`Đã xóa ${response.data?.deleted || 0} tài liệu`)
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi xóa tài liệu')
    },
  })
}

/**
 * ============================================================================
 * REORDER PROJECT DOCS
 * ============================================================================
 */

interface ReorderProjectDocsParams {
  projectId: string
  data: ReorderProjectDocsInput
}

/**
 * Reorder project docs
 * POST /projects/:projectId/docs/reorder
 */
export const reorderProjectDocs = async ({
  projectId,
  data,
}: ReorderProjectDocsParams): Promise<ReorderDocsResponse> => {
  return apiClient.post(`/projects/${projectId}/docs/reorder`, data)
}

/**
 * Hook to reorder project docs
 */
export const useReorderProjectDocs = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: reorderProjectDocs,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi sắp xếp')
    },
  })
}

/**
 * ============================================================================
 * UPLOAD TEMPLATE
 * ============================================================================
 */

interface UploadTemplateParams {
  projectId: string
  docId: string
  file: File
}

/**
 * Upload custom template for a project doc
 * POST /projects/:projectId/docs/:docId/template
 */
export const uploadTemplate = async ({
  projectId,
  docId,
  file,
}: UploadTemplateParams): Promise<UploadTemplateResponse> => {
  const formData = new FormData()
  formData.append('file', file)

  return apiClient.post(
    `/projects/${projectId}/docs/${docId}/template`,
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    },
  )
}

/**
 * Hook to upload template
 */
export const useUploadTemplate = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: uploadTemplate,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: docKeys.projectDocs(variables.projectId),
      })
      toast.success('Upload template thành công')
    },
    onError: (error) => {
      toast.error(error?.message || 'Lỗi khi upload template')
    },
  })
}
