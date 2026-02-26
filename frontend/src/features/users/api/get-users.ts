import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type { UsersQueryParams, UsersResponse } from '../types'
import { userKeys } from './keys'

/**
 * ============================================================================
 * GET USERS LIST
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Fetch users with pagination and filters
 * GET /users
 */
export const getUsers = async (
  params: UsersQueryParams = {},
): Promise<UsersResponse> => {
  return apiClient.get('/users', { params })
}

/**
 * 2. Query Options - For prefetching and route loaders
 */
export const getUsersQueryOptions = (params: UsersQueryParams = {}) =>
  queryOptions({
    queryKey: userKeys.list(params),
    queryFn: () => getUsers(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 * Usage: const { data, isLoading, error } = useUsers({ page: 1, limit: 10 })
 */
export const useUsers = (params: UsersQueryParams = {}) => {
  return useQuery(getUsersQueryOptions(params))
}

/**
 * ============================================================================
 * GET USER BY ID
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get single user by ID
 * GET /users/:id
 */
export const getUser = async (id: string) => {
  return apiClient.get(`/users/${id}`)
}

/**
 * 2. Query Options
 */
export const getUserQueryOptions = (id: string) =>
  queryOptions({
    queryKey: userKeys.detail(id),
    queryFn: () => getUser(id),
    enabled: !!id,
  })

/**
 * 3. React Query Hook
 */
export const useUser = (id: string) => {
  return useQuery(getUserQueryOptions(id))
}
