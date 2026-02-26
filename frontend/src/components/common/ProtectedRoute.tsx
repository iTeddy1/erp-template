import { AllowedRoles, UserRoleType } from '@/config/permissions'
import { usePermission } from '@/hooks/use-permission'
import { selectIsAuthenticated } from '@/store/slices/authSlice'
import { useNavigate } from '@tanstack/react-router'
import { ReactNode, useEffect } from 'react'
import { useSelector } from 'react-redux'

interface ProtectedRouteProps {
  children: ReactNode
  /**
   * Optional: Restrict route to specific roles
   * If not provided, only authentication is checked
   */
  allowedRoles?: AllowedRoles | UserRoleType[]
  /**
   * Optional: Custom redirect path for unauthorized users
   * Defaults to '/' (home) for authenticated but unauthorized users
   */
  unauthorizedRedirect?: string
}

/**
 * Protected Route Component
 *
 * - Redirects to /login if user is not authenticated
 * - Redirects to unauthorizedRedirect (default: /) if user doesn't have required role
 *
 * @example
 * ```tsx
 * // Authentication only
 * <ProtectedRoute>
 *   <Dashboard />
 * </ProtectedRoute>
 *
 * // With role restriction
 * <ProtectedRoute allowedRoles={RBAC.SYSTEM.MANAGE_USERS}>
 *   <UserManagement />
 * </ProtectedRoute>
 *
 * // With custom redirect
 * <ProtectedRoute
 *   allowedRoles={['ADMIN']}
 *   unauthorizedRedirect="/dashboard"
 * >
 *   <AdminPanel />
 * </ProtectedRoute>
 * ```
 */
export function ProtectedRoute({
  children,
  allowedRoles,
  unauthorizedRedirect = '/',
}: ProtectedRouteProps) {
  const navigate = useNavigate()
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const { hasPermission, userRole } = usePermission()

  useEffect(() => {
    // Not authenticated -> redirect to login
    if (!isAuthenticated) {
      navigate({ to: '/login' })
    }

    // Authenticated but no role permission -> redirect to unauthorized path
    if (allowedRoles && !hasPermission(allowedRoles as AllowedRoles)) {
      navigate({ to: unauthorizedRedirect })
    }
  }, [
    isAuthenticated,
    allowedRoles,
    hasPermission,
    navigate,
    unauthorizedRedirect,
    userRole,
  ])

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return null
  }

  // Don't render children if role check fails
  if (allowedRoles && !hasPermission(allowedRoles as AllowedRoles)) {
    return null
  }

  return <>{children}</>
}
