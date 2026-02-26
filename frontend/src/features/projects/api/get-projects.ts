import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  ProjectResponse,
  ProjectsQueryParams,
  ProjectsResponse,
} from '../types'
import { projectKeys } from './keys'

/**
 * ============================================================================
 * GET PROJECTS LIST
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Fetch projects with pagination and filters
 * GET /projects
 */
export const getProjects = async (
  params: ProjectsQueryParams = {},
): Promise<ProjectsResponse> => {
  return apiClient.get('/projects', { params })
}

/**
 * 2. Query Options - For prefetching and route loaders
 */
export const getProjectsQueryOptions = (params: ProjectsQueryParams = {}) =>
  queryOptions({
    queryKey: projectKeys.list(params),
    queryFn: () => getProjects(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 * Usage: const { data, isLoading } = useProjects({ page: 1, limit: 10 })
 */
export const useProjects = (params: ProjectsQueryParams = {}) => {
  return useQuery(getProjectsQueryOptions(params))
}

/**
 * ============================================================================
 * GET PROJECT BY ID
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get single project by ID with phases and documents
 * GET /projects/:id?includePhases=true&includeDocuments=true
 */
export const getProject = async (
  id: string,
  includePhases: boolean = true,
  includeDocuments: boolean = true,
): Promise<ProjectResponse> => {
  return apiClient.get(`/projects/${id}`, {
    params: {
      includePhases: includePhases ? 'true' : 'false',
      includeDocuments: includeDocuments ? 'true' : 'false',
    },
  })
}

/**
 * 2. Query Options
 */
export const getProjectQueryOptions = (
  id: string,
  includePhases: boolean = true,
  includeDocuments: boolean = true,
) =>
  queryOptions({
    queryKey: projectKeys.detail(id),
    queryFn: () => getProject(id, includePhases, includeDocuments),
    enabled: !!id,
  })

/**
 * 3. React Query Hook
 * Usage: const { data } = useProject('project-id')
 */
export const useProject = (
  id: string,
  includePhases: boolean = true,
  includeDocuments: boolean = true,
) => {
  return useQuery(getProjectQueryOptions(id, includePhases, includeDocuments))
}
