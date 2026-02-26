import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import type { Invoice } from '../../types'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

interface InvoiceViewDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice: Invoice | null
}

export const InvoiceViewDialog = ({
  open,
  onOpenChange,
  invoice,
}: InvoiceViewDialogProps) => {
  if (!invoice) return null

  const vatAmount = invoice.totalAmount - invoice.amount

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Chi tiết hóa đơn</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Invoice Number and Status */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Số hóa đơn</p>
              <p className="text-2xl font-bold font-mono">
                {invoice.invoiceNumber}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={invoice.direction === 'OUT' ? 'default' : 'secondary'}
                className="text-sm"
              >
                {invoice.direction === 'OUT'
                  ? 'Hóa đơn đầu ra'
                  : 'Hóa đơn đầu vào'}
              </Badge>
              <InvoiceStatusBadge status={invoice.status} />
            </div>
          </div>

          <Separator />

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Ngày phát hành
              </p>
              <p className="mt-1 text-lg">{formatDate(invoice.issueDate)}</p>
            </div>
            {invoice.dueDate && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Ngày đến hạn
                </p>
                <p className="mt-1 text-lg">{formatDate(invoice.dueDate)}</p>
              </div>
            )}
          </div>

          <Separator />

          {/* Project and Partner */}
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Dự án</p>
              <p className="mt-1">
                {invoice.project ? (
                  <>
                    <span className="font-semibold">
                      {invoice.project.code}
                    </span>
                    {' - '}
                    <span>{invoice.project.name}</span>
                  </>
                ) : (
                  <span className="text-muted-foreground">Không có dự án</span>
                )}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">
                Đối tác
              </p>
              <p className="mt-1">
                {invoice.partner ? (
                  <>
                    <span className="font-semibold">
                      {invoice.partner.name}
                    </span>
                    {invoice.partner.taxCode && (
                      <span className="text-sm text-muted-foreground ml-2">
                        (MST: {invoice.partner.taxCode})
                      </span>
                    )}
                  </>
                ) : (
                  <span className="text-muted-foreground">
                    Không có đối tác
                  </span>
                )}
              </p>
            </div>
          </div>

          <Separator />

          {/* Amount Breakdown */}
          <div className="space-y-3 bg-muted/50 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Tiền trước thuế</span>
              <span className="font-mono text-lg">
                {formatCurrency(invoice.amount)}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                Thuế VAT ({invoice.vatRate}%)
              </span>
              <span className="font-mono text-lg">
                {formatCurrency(vatAmount)}
              </span>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <span className="text-base font-semibold">Tổng tiền</span>
              <span
                className={`font-mono text-2xl font-bold ${
                  invoice.direction === 'IN' ? 'text-red-600' : 'text-green-600'
                }`}
              >
                {formatCurrency(invoice.totalAmount)}
              </span>
            </div>
          </div>

          {/* Description */}
          {invoice.description && (
            <>
              <Separator />
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Mô tả
                </p>
                <p className="mt-2 text-sm whitespace-pre-wrap">
                  {invoice.description}
                </p>
              </div>
            </>
          )}

          {/* Metadata */}
          <Separator />
          <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
            <div>
              <p>Tạo lúc: {formatDate(invoice.createdAt)}</p>
            </div>
            <div>
              <p>Cập nhật: {formatDate(invoice.updatedAt)}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
