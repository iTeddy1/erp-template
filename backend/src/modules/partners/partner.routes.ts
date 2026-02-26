import { FastifyInstance } from "fastify";
import { PartnerController } from "./partner.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

export async function partnerRoutes(fastify: FastifyInstance, controller: PartnerController) {
  // Get all partners - All authenticated users
  fastify.get("/partners", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.VIEW)],
    handler: controller.getPartners.bind(controller),
  });

  // Get partner by ID - All authenticated users
  fastify.get("/partners/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.VIEW)],
    handler: controller.getPartnerById.bind(controller),
  });

  // Create partner - ADMIN, MANAGER only
  fastify.post("/partners", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.CREATE_EDIT)],
    handler: controller.createPartner.bind(controller),
  });

  // Update partner - ADMIN, MANAGER only
  fastify.patch("/partners/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.CREATE_EDIT)],
    handler: controller.updatePartner.bind(controller),
  });

  // Delete partner - ADMIN only
  fastify.delete("/partners/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.DELETE)],
    handler: controller.deletePartner.bind(controller),
  });

  // Partner Accounts (Sub-resource)
  // Get accounts - All authenticated users
  fastify.get("/partners/:partnerId/accounts", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.VIEW)],
    handler: controller.getPartnerAccounts.bind(controller),
  });

  // Create account - ADMIN, MANAGER only
  fastify.post("/partners/:partnerId/accounts", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.CREATE_EDIT)],
    handler: controller.createPartnerAccount.bind(controller),
  });

  // Update account - ADMIN, MANAGER only
  fastify.patch("/partners/:partnerId/accounts/:accountId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.CREATE_EDIT)],
    handler: controller.updatePartnerAccount.bind(controller),
  });

  // Delete account - ADMIN only
  fastify.delete("/partners/:partnerId/accounts/:accountId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.PARTNER.DELETE)],
    handler: controller.deletePartnerAccount.bind(controller),
  });
}
