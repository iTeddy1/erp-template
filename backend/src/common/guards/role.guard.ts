import { FastifyRequest, FastifyReply } from "fastify";
import { UserRole } from "@prisma/client";
import { ForbiddenError, UnauthorizedError } from "../exceptions/app-error.js";
import { MSG } from "../constants/messages.vi.js";
import { AllowedRoles, hasPermission } from "@/common/config/permissions.js";

/**
 * Role Guard - RBAC Middleware Factory
 *
 * Creates a preHandler function that checks if the authenticated user
 * has one of the allowed roles for the endpoint.
 *
 * Usage:
 * ```typescript
 * fastify.get('/admin-only', {
 *   preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
 *   handler: controller.adminOnlyEndpoint
 * });
 * ```
 *
 * @param allowedRoles - Array of roles that are permitted to access the endpoint
 * @returns Fastify preHandler function
 */
export function requireRole(allowedRoles: AllowedRoles) {
  return async function checkRole(request: FastifyRequest, reply: FastifyReply) {
    // Ensure user is authenticated (should be set by authenticate middleware)
    if (!request.user) {
      throw new UnauthorizedError(MSG.ERROR.UNAUTHORIZED);
    }

    const userRole = request.user.role;

    // Check if user's role is in the allowed roles
    if (!hasPermission(userRole, allowedRoles)) {
      throw new ForbiddenError(MSG.ERROR.FORBIDDEN);
    }

    // User has permission, continue to handler
  };
}

/**
 * Helper to combine authenticate and role check into single preHandler array
 *
 * Usage:
 * ```typescript
 * fastify.post('/users', {
 *   preHandler: withRoles(fastify, RBAC.SYSTEM.MANAGE_USERS),
 *   handler: controller.createUser
 * });
 * ```
 */
export function withRoles(fastify: any, allowedRoles: AllowedRoles) {
  return [fastify.authenticate, requireRole(allowedRoles)];
}

/**
 * Role check utility for use within handlers
 * Useful for conditional logic based on role
 *
 * @param userRole - The user's role from request.user.role
 * @param allowedRoles - Array of roles to check against
 * @returns boolean - true if user has one of the allowed roles
 */
export function checkRole(userRole: UserRole, allowedRoles: AllowedRoles): boolean {
  return hasPermission(userRole, allowedRoles);
}

/**
 * Assert role utility - throws ForbiddenError if user doesn't have permission
 * Useful for role checks within service methods
 *
 * @param userRole - The user's role
 * @param allowedRoles - Array of allowed roles
 * @throws ForbiddenError if user doesn't have permission
 */
export function assertRole(userRole: UserRole, allowedRoles: AllowedRoles): void {
  if (!hasPermission(userRole, allowedRoles)) {
    throw new ForbiddenError(MSG.ERROR.FORBIDDEN);
  }
}
