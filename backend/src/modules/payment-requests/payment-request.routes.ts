import { FastifyInstance } from "fastify";
import { PaymentRequestController } from "./payment-request.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

export async function paymentRequestRoutes(fastify: FastifyInstance, controller: PaymentRequestController) {
  // Get all payment requests - All authenticated users
  fastify.get("/payment-requests", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.VIEW)],
    handler: controller.getPaymentRequests,
  });

  // Get payment request by ID - All authenticated users
  fastify.get("/payment-requests/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.VIEW)],
    handler: controller.getPaymentRequestById,
  });

  // Create new payment request - All authenticated users
  fastify.post("/payment-requests", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.CREATE_PAYMENT_REQUEST)],
    handler: controller.createPaymentRequest,
  });

  // Update payment request - ADMIN, MANAGER, ACCOUNTANT
  fastify.patch("/payment-requests/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.UPDATE_PAYMENT_REQUEST)],
    handler: controller.updatePaymentRequest,
  });

  // Delete payment request - ADMIN only
  fastify.delete("/payment-requests/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.DELETE_PAYMENT_REQUEST)],
    handler: controller.deletePaymentRequest,
  });

  // Add files to existing payment request - ADMIN, MANAGER, ACCOUNTANT
  fastify.post("/payment-requests/:id/files", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.UPDATE_PAYMENT_REQUEST)],
    handler: controller.addFiles,
  });

  // Update payment request status (workflow transition) - All authenticated users (permission checked in service)
  fastify.patch("/payment-requests/:id/status", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.UPDATE_PAYMENT_REQUEST)],
    handler: controller.updateStatus,
  });

  // Delete a specific file from payment request - ADMIN, MANAGER, ACCOUNTANT
  fastify.delete("/payment-requests/:id/files/:fileId", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.UPDATE_PAYMENT_REQUEST)],
    handler: controller.deleteFile,
  });

  // Export payment request to Excel - All authenticated users with view permission
  fastify.get("/payment-requests/:id/export", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.VIEW)],
    handler: controller.exportExcel,
  });
}
