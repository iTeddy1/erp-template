import { apiClient } from '@/lib/api-client'
import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { toast } from 'sonner'
import type {
  CreateDocumentInput,
  DocumentResponse,
  DocumentsQueryParams,
  DocumentsResponse,
  UpdateDocumentInput,
} from '../types'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * GET DOCUMENTS
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get project documents
 * GET /projects/:projectId/documents
 */
export const getDocuments = async (
  projectId: string,
  params: DocumentsQueryParams = {},
): Promise<DocumentsResponse> => {
  return apiClient.get(`/projects/${projectId}/documents`, { params })
}

/**
 * 2. Query Options
 */
export const getDocumentsQueryOptions = (
  projectId: string,
  params: DocumentsQueryParams = {},
) =>
  queryOptions({
    queryKey: projectKeys.documentsList(projectId, params),
    queryFn: () => getDocuments(projectId, params),
    enabled: !!projectId,
  })

/**
 * 3. React Query Hook
 */
export const useDocuments = (
  projectId: string,
  params: DocumentsQueryParams = {},
) => {
  return useQuery(getDocumentsQueryOptions(projectId, params))
}

/**
 * ============================================================================
 * CREATE DOCUMENT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Create document
 * POST /projects/:projectId/documents
 */
export const createDocument = async (
  projectId: string,
  data: CreateDocumentInput,
): Promise<DocumentResponse> => {
  return apiClient.post(`/projects/${projectId}/documents`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useCreateDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      data,
    }: {
      projectId: string
      data: CreateDocumentInput
    }) => createDocument(projectId, data),
    onSuccess: (_, variables) => {
      // Invalidate project detail to refetch with updated documents
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.documents(variables.projectId),
      })
      toast.success('Thêm tài liệu thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi thêm tài liệu')
    },
  })
}

/**
 * ============================================================================
 * UPDATE DOCUMENT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Update document
 * PATCH /projects/:projectId/documents/:documentId
 */
export const updateDocument = async (
  projectId: string,
  documentId: string,
  data: UpdateDocumentInput,
): Promise<DocumentResponse> => {
  return apiClient.patch(`/projects/${projectId}/documents/${documentId}`, data)
}

/**
 * 2. React Query Mutation Hook
 */
export const useUpdateDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      documentId,
      data,
    }: {
      projectId: string
      documentId: string
      data: UpdateDocumentInput
    }) => updateDocument(projectId, documentId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.documents(variables.projectId),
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
 * DELETE DOCUMENT
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Delete document
 * DELETE /projects/:projectId/documents/:documentId
 */
export const deleteDocument = async (projectId: string, documentId: string) => {
  return apiClient.delete(`/projects/${projectId}/documents/${documentId}`)
}

/**
 * 2. React Query Mutation Hook
 */
export const useDeleteDocument = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      documentId,
    }: {
      projectId: string
      documentId: string
    }) => deleteDocument(projectId, documentId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      queryClient.invalidateQueries({
        queryKey: projectKeys.documents(variables.projectId),
      })
      toast.success('Xóa tài liệu thành công')
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Có lỗi xảy ra khi xóa tài liệu')
    },
  })
}
