import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RBAC } from '@/config/permissions'
import { AuditLogList } from '@/features/audit-logs/components/AuditLogList'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/system/audit-logs')({
  component: AuditLogsPage,
})

function AuditLogsPage() {
  return (
    <ProtectedRoute allowedRoles={RBAC.AUDIT.VIEW}>
      <AuditLogList />
    </ProtectedRoute>
  )
}
