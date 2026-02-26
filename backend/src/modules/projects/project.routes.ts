import { FastifyInstance } from "fastify";
import { ProjectController } from "./project.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

/**
 * Project Routes
 * Defines all routes for Projects and Phases
 * Protected by authentication and role-based access control
 * Note: Phase Documents are now handled by the docs module
 */

export async function projectRoutes(fastify: FastifyInstance, controller: ProjectController) {
  // Get all projects (with pagination, search, filters) - All authenticated users
  fastify.get("/projects", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.VIEW)],
    handler: controller.getProjects,
  });

  // Get project by ID - All authenticated users
  fastify.get("/projects/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.VIEW)],
    handler: controller.getProjectById,
  });

  // Create new project - ADMIN, MANAGER, STAFF
  fastify.post("/projects", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.CREATE_EDIT)],
    handler: controller.createProject,
  });

  // Update project - ADMIN, MANAGER, STAFF
  fastify.patch("/projects/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.CREATE_EDIT)],
    handler: controller.updateProject,
  });

  // Delete project - ADMIN only
  fastify.delete("/projects/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.DELETE)],
    handler: controller.deleteProject,
  });

  // ===========================
  // PHASE ROUTES
  // ===========================

  // Get all phases (independent endpoint) - All authenticated users
  fastify.get("/phases", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.VIEW)],
    handler: controller.getAllPhases,
  });

  // Create phase (linked to project for validation) - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/phases", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.CREATE_EDIT)],
    handler: controller.createPhase,
  });

  // Update phase - ADMIN, MANAGER, STAFF
  fastify.patch("/projects/:projectId/phases/:phaseId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.CREATE_EDIT)],
    handler: controller.updatePhase,
  });

  // Delete phase - ADMIN only
  fastify.delete("/projects/:projectId/phases/:phaseId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PROJECT.DELETE)],
    handler: controller.deletePhase,
  });
}
