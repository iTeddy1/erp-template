import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type { RolesResponse } from '../types'

/**
 * ============================================================================
 * GET ROLES
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Fetch all roles
 * GET /roles
 */
export const getRoles = async (): Promise<RolesResponse> => {
  return apiClient.get('/roles', {
    params: { limit: 100 }, // Get all roles without pagination
  })
}

/**
 * 2. Query Options
 */
export const getRolesQueryOptions = () =>
  queryOptions({
    queryKey: ['roles'],
    queryFn: getRoles,
    staleTime: 1000 * 60 * 30, // 30 minutes - roles don't change often
  })

/**
 * 3. React Query Hook
 * Usage: const { data: rolesData } = useRoles()
 */
export const useRoles = () => {
  return useQuery(getRolesQueryOptions())
}
