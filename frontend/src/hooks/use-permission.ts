import { AllowedRoles, UserRoleType } from '@/config/permissions'
import { selectCurrentUser } from '@/store/slices/authSlice'
import { useCallback, useMemo } from 'react'
import { useSelector } from 'react-redux'

/**
 * Hook to check user permissions based on role
 *
 * @example
 * ```tsx
 * const { hasPermission, hasAnyRole, userRole } = usePermission()
 *
 * // Check against RBAC config
 * if (hasPermission(RBAC.SYSTEM.MANAGE_USERS)) {
 *   // Show admin-only content
 * }
 *
 * // Check specific roles
 * if (hasAnyRole(['ADMIN', 'MANAGER'])) {
 *   // Show manager+ content
 * }
 * ```
 */
export function usePermission() {
  const user = useSelector(selectCurrentUser)

  const userRole = useMemo(() => user?.role as UserRoleType | undefined, [user])

  /**
   * Check if user has permission based on allowed roles array
   */
  const hasPermission = useCallback(
    (allowedRoles: AllowedRoles): boolean => {
      if (!userRole) return false
      return allowedRoles.includes(userRole)
    },
    [userRole],
  )

  /**
   * Check if user has any of the specified roles
   */
  const hasAnyRole = useCallback(
    (roles: UserRoleType[]): boolean => {
      if (!userRole) return false
      return roles.includes(userRole)
    },
    [userRole],
  )

  /**
   * Check if user is an admin
   */
  const isAdmin = useMemo(() => userRole === 'ADMIN', [userRole])

  /**
   * Check if user is a manager or higher
   */
  const isManagerOrAbove = useMemo(
    () => userRole === 'ADMIN' || userRole === 'MANAGER',
    [userRole],
  )

  /**
   * Check if user is an accountant
   */
  const isAccountant = useMemo(() => userRole === 'ACCOUNTANT', [userRole])

  /**
   * Check if user is staff
   */
  const isStaff = useMemo(() => userRole === 'STAFF', [userRole])

  return {
    userRole,
    hasPermission,
    hasAnyRole,
    isAdmin,
    isManagerOrAbove,
    isAccountant,
    isStaff,
  }
}

export default usePermission
