import { apiClient } from '@/lib/api-client'
import type { PaginatedApiResponse } from '@/types/api'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type { AuditLog, AuditLogsQueryParams } from '../types'
import { auditLogKeys } from './keys'

/**
 * Get Audit Logs (System activity history)
 */
export const getAuditLogs = async (
  params?: AuditLogsQueryParams,
): Promise<PaginatedApiResponse<AuditLog>> => {
  return apiClient.get('/audit-logs', {
    params,
  })
}

/**
 * Query Options Factory
 */
export const getAuditLogsQueryOptions = (params?: AuditLogsQueryParams) =>
  queryOptions({
    queryKey: auditLogKeys.list(params),
    queryFn: () => getAuditLogs(params),
  })

/**
 * React Query Hook
 */
export const useAuditLogs = (params?: AuditLogsQueryParams) => {
  return useQuery(getAuditLogsQueryOptions(params))
}
