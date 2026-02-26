import { Badge } from '@/components/ui/badge'
import {
  PAYMENT_REQUEST_STATUS_COLORS,
  PAYMENT_REQUEST_STATUS_LABELS,
  PaymentRequestStatus,
} from '../../types'

interface PaymentRequestStatusBadgeProps {
  status: PaymentRequestStatus
  className?: string
}

export const PaymentRequestStatusBadge = ({
  status,
  className,
}: PaymentRequestStatusBadgeProps) => {
  return (
    <Badge
      variant={PAYMENT_REQUEST_STATUS_COLORS[status]}
      className={className}
    >
      {PAYMENT_REQUEST_STATUS_LABELS[status]}
    </Badge>
  )
}
