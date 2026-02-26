import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { RBAC } from '@/config/permissions'
import { PaymentRequestList } from '@/features/finance/payment-requests/components/PaymentRequestList'
import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/finance/payment-requests')({
  component: PaymentRequestPage,
})

function PaymentRequestPage() {
  return (
    <ProtectedRoute allowedRoles={RBAC.FINANCE.VIEW}>
      <PaymentRequestList />
      <Outlet />
    </ProtectedRoute>
  )
}
