import { UserRole } from "@prisma/client";

/**
 * Centralized Role-Based Access Control (RBAC) Configuration
 *
 * Defines which roles have access to specific actions across the application.
 * With UserRole enum imported from Prisma, we can ensure that our RBAC configuration stays in sync with our database roles.
 */
export const RBAC = {
  /**
   * System-level permissions (User management, Master data)
   */
  SYSTEM: {
    /** Create, update, delete users */
    MANAGE_USERS: [UserRole.ADMIN] as const,
    /** Manage StandardDocs and master data */
    MANAGE_MASTER_DATA: [UserRole.ADMIN] as const,
    /** View all users */
    VIEW_USERS: [UserRole.ADMIN, UserRole.MANAGER] as const,
  },
} as const;

/**
 * Type helper for extracting allowed roles from RBAC configuration
 */
export type AllowedRoles = readonly UserRole[];

/**
 * Helper function to check if a role has permission
 */
export function hasPermission(userRole: UserRole, allowedRoles: AllowedRoles): boolean {
  return allowedRoles.includes(userRole);
}
