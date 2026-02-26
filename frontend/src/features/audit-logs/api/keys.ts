import type { AuditLogsQueryParams } from '../types'

/**
 * Query Key Factory for Audit Logs
 */
export const auditLogKeys = {
  all: ['audit-logs'] as const,
  lists: () => [...auditLogKeys.all, 'list'] as const,
  list: (params?: AuditLogsQueryParams) =>
    [...auditLogKeys.lists(), params] as const,
}
