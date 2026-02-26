import { FastifyInstance } from "fastify";
import { InvoiceController } from "./invoice.controller.js";
import { requireRole } from "@/common/guards/role.guard.js";
import { RBAC } from "@/common/config/permissions.js";

export async function invoiceRoutes(fastify: FastifyInstance, controller: InvoiceController) {
  // Get all invoices - All authenticated users with FINANCE.VIEW
  fastify.get("/invoices", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.VIEW)],
    handler: controller.getInvoices,
  });

  // Get invoice by ID - All authenticated users with FINANCE.VIEW
  fastify.get("/invoices/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.VIEW)],
    handler: controller.getInvoiceById,
  });

  // Create new invoice - ADMIN, ACCOUNTANT only
  fastify.post("/invoices", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.MANAGE_INVOICES)],
    handler: controller.createInvoice,
  });

  // Update invoice - ADMIN, ACCOUNTANT only
  fastify.patch("/invoices/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.MANAGE_INVOICES)],
    handler: controller.updateInvoice,
  });

  // Delete invoice - ADMIN only
  fastify.delete("/invoices/:id", {
    preHandler: [fastify.authenticate, requireRole(RBAC.FINANCE.DELETE_INVOICES)],
    handler: controller.deleteInvoice,
  });
}
