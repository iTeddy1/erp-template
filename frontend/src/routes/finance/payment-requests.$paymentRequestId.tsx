import { PaymentRequestDetailPage } from '@/features/finance/payment-requests/components/PaymentRequestDetailPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/finance/payment-requests/$paymentRequestId',
)({
  component: PaymentRequestDetailPage,
})
