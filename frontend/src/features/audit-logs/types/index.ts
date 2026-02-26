import type { BaseEntity } from '@/types/base'

/**
 * ============================================================================
 * ENTITIES
 * ============================================================================
 */

/**
 * Audit Log Entry
 */
export interface AuditLog extends BaseEntity {
  userId: string
  userName: string
  userEmail: string
  action: string // e.g., "CREATE", "UPDATE", "DELETE", "APPROVE", "REJECT"
  entity: string // e.g., "Invoice", "PaymentRequest", "Project"
  entityId: string
  details?: string // JSON string or description
  ipAddress?: string
  timestamp: string
}

/**
 * ============================================================================
 * QUERY PARAMS
 * ============================================================================
 */

/**
 * Audit Logs Query Parameters
 */
export interface AuditLogsQueryParams {
  page?: number
  limit?: number
  search?: string
  action?: string
  entity?: string
  startDate?: string
  endDate?: string
}
