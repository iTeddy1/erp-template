import { apiClient } from '@/lib/api-client'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type {
  PaymentRequestResponse,
  PaymentRequestsQueryParams,
  PaymentRequestsResponse,
} from '../../types'
import { paymentRequestKeys } from './keys'

/**
 * ============================================================================
 * GET PAYMENT REQUESTS LIST
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Fetch payment requests with pagination and filters
 * GET /payment-requests
 */
export const getPaymentRequests = async (
  params: PaymentRequestsQueryParams = {},
): Promise<PaymentRequestsResponse> => {
  return apiClient.get('/payment-requests', { params })
}

/**
 * 2. Query Options - For prefetching and route loaders
 */
export const getPaymentRequestsQueryOptions = (
  params: PaymentRequestsQueryParams = {},
) =>
  queryOptions({
    queryKey: paymentRequestKeys.list(params),
    queryFn: () => getPaymentRequests(params),
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

/**
 * 3. React Query Hook
 * Usage: const { data, isLoading } = usePaymentRequests({ page: 1, status: 'PENDING' })
 */
export const usePaymentRequests = (params: PaymentRequestsQueryParams = {}) => {
  return useQuery(getPaymentRequestsQueryOptions(params))
}

/**
 * ============================================================================
 * GET PAYMENT REQUEST BY ID
 * ============================================================================
 */

/**
 * 1. Pure Axios function - Get single payment request by ID
 * GET /payment-requests/:id
 */
export const getPaymentRequest = async (
  id: string,
): Promise<PaymentRequestResponse> => {
  return apiClient.get(`/payment-requests/${id}`)
}

/**
 * 2. Query Options
 */
export const getPaymentRequestQueryOptions = (id: string) =>
  queryOptions({
    queryKey: paymentRequestKeys.detail(id),
    queryFn: () => getPaymentRequest(id),
    enabled: !!id,
  })

/**
 * 3. React Query Hook
 * Usage: const { data } = usePaymentRequest('request-id')
 */
export const usePaymentRequest = (id: string) => {
  return useQuery(getPaymentRequestQueryOptions(id))
}
