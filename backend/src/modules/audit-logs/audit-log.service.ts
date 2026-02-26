import { AuditLogRepository } from "./audit-log.repository.js";
import type { AuditLogsQueryDto } from "./dtos/audit-log.dto.js";

/**
 * Audit Log Service - Business Logic Layer
 * Handles audit logging with silent fail pattern
 */
export class AuditLogService {
  constructor(private repository: AuditLogRepository) {}

  /**
   * Get audit logs with filters and pagination
   */
  async getAuditLogs(params: AuditLogsQueryDto) {
    const result = await this.repository.findMany(params);

    // Transform data to include user info
    const transformedData = result.data.map((log: any) => ({
      id: log.id,
      userId: log.userId,
      userName: log.user?.name || "Unknown",
      userEmail: log.user?.email || "N/A",
      action: log.action,
      entity: log.entity,
      entityId: log.entityId,
      details: log.details,
      ipAddress: log.ipAddress,
      timestamp: log.createdAt.toISOString(),
    }));

    return {
      data: transformedData,
      pagination: result.pagination,
    };
  }

  /**
   * Log an action
   * Uses silent fail pattern - errors are logged but don't throw
   */
  async log(
    userId: string,
    action: string,
    entity: string,
    entityId: string,
    details?: string,
    ipAddress?: string
  ): Promise<void> {
    try {
      await this.repository.create({
        userId,
        action,
        entity,
        entityId,
        details,
        ipAddress,
      });
    } catch (error) {
      // Silent fail - log error but don't throw
      console.error("Failed to create audit log:", error);
    }
  }
}
