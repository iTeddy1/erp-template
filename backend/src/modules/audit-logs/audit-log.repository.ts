import type { PrismaClient } from "@prisma/client";
import type { AuditLogsQueryDto } from "./dtos/audit-log.dto.js";

/**
 * Audit Log Repository - Database Access Layer
 * Handles direct database operations for audit logs
 */
export class AuditLogRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get audit logs with filters and pagination
   */
  async findMany(params: AuditLogsQueryDto) {
    const { page = 1, limit = 10, userId, entity, entityId, action } = params;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (userId) where.userId = userId;
    if (entity) where.entity = entity;
    if (entityId) where.entityId = entityId;
    if (action) where.action = action;

    // Fetch data and count in parallel
    const [data, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Create audit log entry
   */
  async create(data: {
    userId: string;
    action: string;
    entity: string;
    entityId: string;
    details?: string;
    ipAddress?: string;
  }) {
    return this.prisma.auditLog.create({
      data,
    });
  }
}
