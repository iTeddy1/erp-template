import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RBAC } from '@/config/permissions'
import { InvoiceGroupedPage } from '@/features/finance/invoices/components/InvoiceGroupedPage'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/finance/invoices')({
  component: InvoicesPage,
})

function InvoicesPage() {
  return (
    <ProtectedRoute allowedRoles={RBAC.FINANCE.VIEW}>
      <InvoiceGroupedPage />
      <Outlet />
    </ProtectedRoute>
  )
}
