import type { FastifyReply, FastifyRequest } from "fastify";
import { AuditLogService } from "./audit-log.service.js";
import { auditLogsQuerySchema } from "./dtos/audit-log.dto.js";
import { MSG } from "../../common/constants/messages.vi.js";

/**
 * Audit Log Controller - HTTP Request Handler
 * Handles incoming requests and returns responses
 */
export class AuditLogController {
  constructor(private service: AuditLogService) {}

  /**
   * GET /audit-logs - Get audit logs with filters
   */
  async getAuditLogs(request: FastifyRequest, reply: FastifyReply) {
    const query = auditLogsQuerySchema.parse(request.query);
    const result = await this.service.getAuditLogs(query);

    return reply.status(200).send({
      success: true,
      message: MSG.AUDIT_LOG.LIST_FETCHED,
      data: result.data,
      pagination: result.pagination,
    });
  }
}
