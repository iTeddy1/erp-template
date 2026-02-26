import { apiClient } from '@/lib/api-client'
import { queryOptions, useMutation, useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { AuthResponse, LoginCredentials, MeResponse } from '../types'
import { authKeys } from './keys'

/**
 * ============================================================================
 * LOGIN
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Login API call
 * POST /auth/login
 */
export const login = async (
  credentials: LoginCredentials,
): Promise<AuthResponse> => {
  return apiClient.post('/auth/login', credentials)
}

/**
 * 2. React Query Mutation Hook
 * Usage: const { mutate: login, isPending } = useLogin()
 */
export const useLogin = () => {
  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      console.log('Đăng nhập thành công:', data.data.user.name)
      // Note: Toast is handled in LoginForm component after dispatch
    },
    onError: (error: any) => {
      toast.error(error?.message || 'Đăng nhập thất bại')
    },
  })
}

/**
 * ============================================================================
 * GET CURRENT USER (ME)
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get current user info
 * GET /auth/me
 */
export const getMe = async (): Promise<MeResponse> => {
  return apiClient.get('/auth/me')
}

/**
 * 2. Query Options
 */
export const getMeQueryOptions = () =>
  queryOptions({
    queryKey: authKeys.me(),
    queryFn: getMe,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 */
export const useMe = () => {
  return useQuery(getMeQueryOptions())
}
