import { FastifyInstance } from "fastify";
import { RoleController } from "./role.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

/**
 * Role Routes
 * Note: With the new UserRole enum, this module may become deprecated.
 * Keeping for backward compatibility.
 * Protected by authentication and role-based access control
 */
export async function roleRoutes(fastify: FastifyInstance, controller: RoleController) {
  // Get all roles - ADMIN, MANAGER can view
  fastify.get("/roles", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.VIEW_USERS)],
    handler: controller.getRoles.bind(controller),
  });

  // Get role by ID - ADMIN, MANAGER can view
  fastify.get("/roles/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.VIEW_USERS)],
    handler: controller.getRoleById.bind(controller),
  });

  // Create new role - ADMIN only
  fastify.post("/roles", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.createRole.bind(controller),
  });

  // Update role - ADMIN only
  fastify.patch("/roles/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.updateRole.bind(controller),
  });

  // Delete role - ADMIN only
  fastify.delete("/roles/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.deleteRole.bind(controller),
  });
}
