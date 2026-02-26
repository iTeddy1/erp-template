import type { FastifyInstance } from "fastify";
import type { AuditLogController } from "./audit-log.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

/**
 * Audit Log Routes
 * Protected by authentication and role-based access control
 */
export async function auditLogRoutes(instance: FastifyInstance, controller: AuditLogController) {
  // GET /audit-logs - Get all audit logs (ADMIN, MANAGER only)
  instance.get("/audit-logs", {
    preHandler: [instance.authenticate, requireRole(RBAC.AUDIT.VIEW)],
    handler: controller.getAuditLogs.bind(controller),
  });
}
