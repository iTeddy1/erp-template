import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RBAC } from '@/config/permissions'
import { UserList } from '@/features/users/components/UserList'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/users/')({
  component: UsersPage,
})

function UsersPage() {
  return (
    <ProtectedRoute allowedRoles={RBAC.SYSTEM.VIEW_USERS}>
      <UserList />
    </ProtectedRoute>
  )
}
