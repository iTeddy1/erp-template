import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  PartnerListResponse,
  PartnerResponse,
  PartnersQueryParams,
} from '../types'
import { partnerKeys } from './keys'

/**
 * ============================================================================
 * GET PARTNERS LIST
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Fetch partners with pagination and filters
 * GET /partners
 */
export const getPartners = async (
  params: PartnersQueryParams = {},
): Promise<PartnerListResponse> => {
  return apiClient.get('/partners', { params })
}

/**
 * 2. Query Options - For prefetching and route loaders
 */
export const getPartnersQueryOptions = (params: PartnersQueryParams = {}) =>
  queryOptions({
    queryKey: partnerKeys.list(params),
    queryFn: () => getPartners(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 * Usage: const { data, isLoading, error } = usePartners({ page: 1, limit: 10 })
 */
export const usePartners = (params: PartnersQueryParams = {}) => {
  return useQuery(getPartnersQueryOptions(params))
}

/**
 * ============================================================================
 * GET PARTNER BY ID
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get single partner by ID
 * GET /partners/:id
 */
export const getPartner = async (
  id: string,
  includeAccounts: boolean = false,
): Promise<PartnerResponse> => {
  return apiClient.get(`/partners/${id}`, {
    params: { includeAccounts: includeAccounts ? 'true' : 'false' },
  })
}

/**
 * 2. Query Options
 */
export const getPartnerQueryOptions = (
  id: string,
  includeAccounts: boolean = false,
) =>
  queryOptions({
    queryKey: partnerKeys.detail(id),
    queryFn: () => getPartner(id, includeAccounts),
    enabled: !!id,
  })

/**
 * 3. React Query Hook
 * Usage: const { data } = usePartner('partner-id', true)
 */
export const usePartner = (id: string, includeAccounts: boolean = false) => {
  return useQuery(getPartnerQueryOptions(id, includeAccounts))
}
