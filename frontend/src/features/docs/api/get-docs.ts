import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type { ProjectDocsResponse, StandardDocsResponse } from '../types'
import { docKeys } from './keys'

/**
 * ============================================================================
 * GET STANDARD DOCS (Master Data)
 * ============================================================================
 */

/**
 * Fetch all standard docs (master data tree)
 * GET /standard-docs
 */
export const getStandardDocs = async (): Promise<StandardDocsResponse> => {
  return apiClient.get('/standard-docs')
}

/**
 * Query Options for standard docs
 */
export const getStandardDocsQueryOptions = () =>
  queryOptions({
    queryKey: docKeys.standardDocs(),
    queryFn: getStandardDocs,
    staleTime: 1000 * 60 * 60, // 1 hour (master data rarely changes)
  })

/**
 * Hook to fetch standard docs
 */
export const useStandardDocs = () => {
  return useQuery(getStandardDocsQueryOptions())
}

/**
 * ============================================================================
 * GET PROJECT DOCS
 * ============================================================================
 */

/**
 * Fetch all project docs for a project (tree view)
 * GET /projects/:projectId/docs
 */
export const getProjectDocs = async (
  projectId: string,
): Promise<ProjectDocsResponse> => {
  return apiClient.get(`/projects/${projectId}/docs`)
}

/**
 * Query Options for project docs
 */
export const getProjectDocsQueryOptions = (projectId: string) =>
  queryOptions({
    queryKey: docKeys.projectDocs(projectId),
    queryFn: () => getProjectDocs(projectId),
    enabled: !!projectId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * Hook to fetch project docs
 */
export const useProjectDocs = (projectId: string) => {
  return useQuery(getProjectDocsQueryOptions(projectId))
}
