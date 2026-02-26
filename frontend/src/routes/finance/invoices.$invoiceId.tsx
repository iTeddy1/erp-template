import { InvoiceViewPage } from '@/features/finance/invoices/components/InvoiceViewPage'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/finance/invoices/$invoiceId')({
  component: InvoiceViewPage,
})
