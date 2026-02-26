import { z } from "zod";

/**
 * Query Parameters for fetching audit logs
 */
export const auditLogsQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
  userId: z.string().uuid().optional(),
  entity: z.string().optional(),
  entityId: z.string().uuid().optional(),
  action: z.string().optional(),
});

export type AuditLogsQueryDto = z.infer<typeof auditLogsQuerySchema>;
