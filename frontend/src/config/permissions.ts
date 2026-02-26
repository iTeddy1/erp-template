/**
 * Frontend RBAC Permission Configuration
 * Mirrors the backend RBAC structure for UI permission handling
 */

// User roles - must match backend UserRole enum
export const UserRole = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  ACCOUNTANT: 'ACCOUNTANT',
  STAFF: 'STAFF',
} as const

export type UserRoleType = (typeof UserRole)[keyof typeof UserRole]

/**
 * Centralized Permission Map for Frontend
 * Used to control:
 * - Route access
 * - Sidebar navigation visibility
 * - UI element visibility (buttons, menus, etc.)
 */
export const RBAC = {
  /**
   * System-level permissions (User management, Master data)
   */
  SYSTEM: {
    MANAGE_USERS: [UserRole.ADMIN] as const,
    MANAGE_MASTER_DATA: [UserRole.ADMIN] as const,
    VIEW_USERS: [UserRole.ADMIN, UserRole.MANAGER] as const,
  },

  /**
   * Project-related permissions
   */
  PROJECT: {
    VIEW: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
    CREATE_EDIT: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] as const,
    DELETE: [UserRole.ADMIN] as const,
  },

  /**
   * Partner-related permissions
   */
  PARTNER: {
    VIEW: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
    CREATE_EDIT: [UserRole.ADMIN, UserRole.MANAGER] as const,
    DELETE: [UserRole.ADMIN] as const,
  },

  /**
   * Finance-related permissions (Invoices, Payment Requests)
   */
  FINANCE: {
    VIEW_DASHBOARD: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
    ] as const,
    VIEW: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
    MANAGE_INVOICES: [UserRole.ADMIN, UserRole.ACCOUNTANT] as const,
    DELETE_INVOICES: [UserRole.ADMIN] as const,
    CREATE_PAYMENT_REQUEST: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
    UPDATE_PAYMENT_REQUEST: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
    ] as const,
    DELETE_PAYMENT_REQUEST: [UserRole.ADMIN] as const,
    APPROVE_PAYMENT: [UserRole.ADMIN, UserRole.MANAGER] as const,
    MARK_PAID: [UserRole.ADMIN, UserRole.ACCOUNTANT] as const,
  },

  /**
   * Document-related permissions
   */
  DOCS: {
    VIEW: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
    CREATE_EDIT: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] as const,
    DELETE: [UserRole.ADMIN, UserRole.MANAGER] as const,
  },

  /**
   * Audit log permissions
   */
  AUDIT: {
    VIEW: [UserRole.ADMIN, UserRole.MANAGER] as const,
  },

  /**
   * Dashboard permissions
   */
  DASHBOARD: {
    VIEW: [
      UserRole.ADMIN,
      UserRole.MANAGER,
      UserRole.ACCOUNTANT,
      UserRole.STAFF,
    ] as const,
  },

  /**
   * Settings permissions
   */
  SETTINGS: {
    VIEW: [UserRole.ADMIN] as const,
    BACKUP: [UserRole.ADMIN] as const,
  },
} as const

export type AllowedRoles = readonly UserRoleType[]
