import { Badge } from '@/components/ui/badge'
import {
  INVOICE_STATUS_COLORS,
  INVOICE_STATUS_LABELS,
  InvoiceStatus,
} from '../../types'

interface InvoiceStatusBadgeProps {
  status: InvoiceStatus
  className?: string
}

export const InvoiceStatusBadge = ({
  status,
  className,
}: InvoiceStatusBadgeProps) => {
  return (
    <Badge variant={INVOICE_STATUS_COLORS[status]} className={className}>
      {INVOICE_STATUS_LABELS[status]}
    </Badge>
  )
}
