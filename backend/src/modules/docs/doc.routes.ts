import { FastifyInstance } from "fastify";
import { DocController } from "./doc.controller.js";
import { requireRole } from '@/common/guards/role.guard.js';
import { RBAC } from '@/common/config/permissions.js';

/**
 * Document Routes
 * Defines all routes for StandardDoc, ProjectDoc, and PhaseDoc management
 * Protected by authentication and role-based access control
 */

export async function docRoutes(fastify: FastifyInstance, controller: DocController) {
  // ===========================
  // STANDARD DOC ROUTES (Admin/Master Data)
  // ===========================

  // Get all standard docs (master data tree) - All authenticated users
  fastify.get("/standard-docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getStandardDocs,
  });

  // Get standard doc by ID - All authenticated users
  fastify.get("/standard-docs/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getStandardDocById,
  });

  // Create standard doc (admin only)
  fastify.post("/standard-docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_MASTER_DATA)],
    handler: controller.createStandardDoc,
  });

  // Update standard doc (admin only)
  fastify.patch("/standard-docs/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_MASTER_DATA)],
    handler: controller.updateStandardDoc,
  });

  // ===========================
  // PROJECT DOC ROUTES (Flexible CRUD)
  // ===========================

  // Get all project docs for a project (tree view) - All authenticated users
  fastify.get("/projects/:projectId/docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getProjectDocs,
  });

  // Export Excel with all project docs and hyperlinks - All authenticated users
  fastify.get("/projects/:projectId/docs/export-excel", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.exportExcel,
  });

  // Get single project doc by ID - All authenticated users
  fastify.get("/projects/:projectId/docs/:docId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getProjectDocById,
  });

  // Initialize project docs from all standard docs - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/init-docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.initializeProjectDocs,
  });

  // Create a new project doc row (flexible) - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.createProjectDoc,
  });

  // Reorder project docs - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/docs/reorder", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.reorderProjectDocs,
  });

  // Bulk delete project docs - ADMIN, MANAGER
  fastify.post("/projects/:projectId/docs/bulk-delete", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.DELETE)],
    handler: controller.bulkDeleteProjectDocs,
  });

  // Update project doc metadata (number, date, signer, content, etc.) - ADMIN, MANAGER, STAFF
  fastify.patch("/projects/:projectId/docs/:docId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.updateProjectDoc,
  });

  // Delete project doc row - ADMIN, MANAGER
  fastify.delete("/projects/:projectId/docs/:docId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.DELETE)],
    handler: controller.deleteProjectDoc,
  });

  // Upload custom template for a project doc - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/docs/:docId/template", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.uploadTemplate,
  });

  // Generate Word document from template - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/docs/:docId/generate", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.generateDocument,
  });

  // ===========================
  // PHASE DOC ROUTES
  // ===========================

  // Get all phase docs for a project - All authenticated users
  fastify.get("/projects/:projectId/phase-docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getPhaseDocsByProject,
  });

  // Get all phase docs for a specific phase - All authenticated users
  fastify.get("/projects/:projectId/phases/:phaseId/docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getPhaseDocsByPhase,
  });

  // Create phase doc with file upload (multipart/form-data) - ADMIN, MANAGER, STAFF
  fastify.post("/projects/:projectId/phases/:phaseId/docs", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.createPhaseDoc,
  });

  // Get phase doc by ID - All authenticated users
  fastify.get("/phase-docs/:docId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.VIEW)],
    handler: controller.getPhaseDocById,
  });

  // Update phase doc metadata (without file) - ADMIN, MANAGER, STAFF
  fastify.patch("/phase-docs/:docId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.DOCS.CREATE_EDIT)],
    handler: controller.updatePhaseDoc,
  });
}
