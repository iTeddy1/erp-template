import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import { Route } from '@/routes/finance/invoices.$invoiceId'
import {
  IconArrowLeft,
  IconDownload,
  IconEdit,
  IconFileInvoice,
  IconRefresh,
  IconTrash,
} from '@tabler/icons-react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useDeleteInvoice } from '../api/delete-invoice'
import { useInvoice } from '../api/get-invoices'
import { FilePreview } from './FilePreview'
import { InvoiceFormDialog } from './InvoiceFormDialog'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

export const InvoiceViewPage = () => {
  const { invoiceId } = Route.useParams()

  const navigate = useNavigate()
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)

  // Fetch invoice data
  const { data, isLoading, error, refetch } = useInvoice(invoiceId)
  const invoice = data?.data

  const { mutate: deleteInvoice, isPending: isDeleting } = useDeleteInvoice()

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    deleteInvoice(invoiceId, {
      onSuccess: () => {
        navigate({ to: '/finance/invoices' })
      },
    })
  }

  const handleEdit = () => {
    setIsEditOpen(true)
  }

  const handleDownload = () => {
    if (invoice?.attachmentUrl) {
      window.open(invoice.attachmentUrl, '_blank')
    }
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    )
  }

  // Error state
  if (error || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <IconFileInvoice className="h-16 w-16 text-muted-foreground mb-4" />
        <p className="text-destructive mb-4">
          {error ? 'Có lỗi xảy ra khi tải dữ liệu' : 'Không tìm thấy hóa đơn'}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/finance/invoices">
              <IconArrowLeft className="mr-2 h-4 w-4" />
              Quay lại
            </Link>
          </Button>
          {error && (
            <Button variant="outline" onClick={() => refetch()}>
              <IconRefresh className="mr-2 h-4 w-4" />
              Thử lại
            </Button>
          )}
        </div>
      </div>
    )
  }

  const vatAmount = invoice.totalAmount - invoice.amount

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/finance/invoices">
              <IconArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Chi tiết hóa đơn</h1>
            <p className="text-muted-foreground mt-1">
              Xem thông tin và file đính kèm
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {invoice.attachmentUrl && (
            <Button variant="outline" onClick={handleDownload}>
              <IconDownload className="mr-2 h-4 w-4" />
              Tải xuống
            </Button>
          )}
          <Button variant="outline" onClick={handleEdit}>
            <IconEdit className="mr-2 h-4 w-4" />
            Chỉnh sửa
          </Button>
          <Button variant="destructive" onClick={handleDeleteClick}>
            <IconTrash className="mr-2 h-4 w-4" />
            Xóa
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Invoice Details */}
        <div className="space-y-6">
          {/* Invoice Number and Status */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin hóa đơn</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Số hóa đơn</p>
                  <p className="text-2xl font-bold font-mono">
                    {invoice.invoiceNumber}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <Badge
                    variant={
                      invoice.direction === 'OUT' ? 'default' : 'secondary'
                    }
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
                  <p className="mt-1 text-lg">
                    {formatDate(invoice.issueDate)}
                  </p>
                </div>
                {invoice.dueDate && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">
                      Ngày đến hạn
                    </p>
                    <p className="mt-1 text-lg">
                      {formatDate(invoice.dueDate)}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Project and Partner */}
          <Card>
            <CardHeader>
              <CardTitle>Dự án & Đối tác</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Dự án
                </p>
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
                    <span className="text-muted-foreground">
                      Không có dự án
                    </span>
                  )}
                </p>
              </div>

              <Separator />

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
            </CardContent>
          </Card>

          {/* Financial Details */}
          <Card>
            <CardHeader>
              <CardTitle>Chi tiết tài chính</CardTitle>
            </CardHeader>
            <CardContent>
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
                      invoice.direction === 'IN'
                        ? 'text-red-600'
                        : 'text-green-600'
                    }`}
                  >
                    {formatCurrency(invoice.totalAmount)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Description */}
          {invoice.description && (
            <Card>
              <CardHeader>
                <CardTitle>Mô tả</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm whitespace-pre-wrap">
                  {invoice.description}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Metadata */}
          <Card>
            <CardHeader>
              <CardTitle>Thông tin hệ thống</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Tạo lúc:</span>
                <span>{formatDate(invoice.createdAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Cập nhật:</span>
                <span>{formatDate(invoice.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - File Preview */}
        <div className="lg:sticky lg:top-6 h-fit">
          <Card>
            <CardHeader>
              <CardTitle>File đính kèm</CardTitle>
            </CardHeader>
            <CardContent>
              {invoice.attachmentUrl ? (
                <FilePreview url={invoice.attachmentUrl} />
              ) : (
                <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg">
                  <IconFileInvoice className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-sm text-muted-foreground">
                    Không có file đính kèm
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Edit Dialog */}
      <InvoiceFormDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        invoice={invoice}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa hóa đơn</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa hóa đơn số {invoice.invoiceNumber}? Hành
              động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
