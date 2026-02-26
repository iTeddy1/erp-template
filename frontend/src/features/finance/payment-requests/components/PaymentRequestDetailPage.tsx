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
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, numberToVietnameseWords } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import {
  IconArrowLeft,
  IconCreditCard,
  IconDownload,
  IconFile,
  IconFileInvoice,
  IconFileSpreadsheet,
  IconHistory,
  IconPaperclip,
  IconRefresh,
  IconTrash,
  IconUser,
} from '@tabler/icons-react'
import { Link, useParams } from '@tanstack/react-router'
import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'
import type { PaymentRequestFile } from '../../types'
import { PAYMENT_METHOD_LABELS } from '../../types'
import {
  useAddPaymentRequestFiles,
  useDeletePaymentRequestFile,
  useExportPaymentRequestExcel,
} from '../api/file-operations'
import { usePaymentRequest } from '../api/get-payment-requests'
import { ApprovalActionButtons } from './ApprovalActionButtons'
import { PaymentRequestStatusBadge } from './PaymentRequestStatusBadge'
import { PaymentStatusTimeline } from './PaymentStatusTimeline'

export const PaymentRequestDetailPage = () => {
  const { paymentRequestId } = useParams({
    from: '/finance/payment-requests/$paymentRequestId',
  })
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [deleteFileDialogOpen, setDeleteFileDialogOpen] = useState(false)
  const [selectedFileId, setSelectedFileId] = useState<string | null>(null)

  // Fetch payment request data
  const { data, isLoading, error, refetch } =
    usePaymentRequest(paymentRequestId)
  const paymentRequest = data?.data

  // Mutations
  const { mutate: exportExcel, isPending: isExporting } =
    useExportPaymentRequestExcel()
  const { mutate: addFiles, isPending: isAddingFiles } =
    useAddPaymentRequestFiles()
  const { mutate: deleteFile, isPending: isDeletingFile } =
    useDeletePaymentRequestFile()

  const handleExportExcel = () => {
    exportExcel(paymentRequestId)
  }

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      addFiles(
        { id: paymentRequestId, files: Array.from(files) },
        {
          onSuccess: () => {
            refetch()
          },
        },
      )
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDeleteFileClick = (fileId: string) => {
    setSelectedFileId(fileId)
    setDeleteFileDialogOpen(true)
  }

  const handleDeleteFileConfirm = () => {
    if (selectedFileId) {
      deleteFile(
        { paymentRequestId, fileId: selectedFileId },
        {
          onSuccess: () => {
            setDeleteFileDialogOpen(false)
            setSelectedFileId(null)
            refetch()
          },
        },
      )
    }
  }

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase()
    if (['xls', 'xlsx'].includes(ext || '')) {
      return <IconFileSpreadsheet className="h-5 w-5 text-green-600" />
    }
    return <IconFile className="h-5 w-5 text-blue-600" />
  }

  const canEditFiles =
    paymentRequest?.status === 'DRAFT' || paymentRequest?.status === 'REJECTED'

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-8 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      </div>
    )
  }

  // Error state
  if (error || !paymentRequest) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <IconFile className="h-16 w-16 text-muted-foreground mb-4" />
        <p className="text-destructive mb-4">
          {error
            ? 'Có lỗi xảy ra khi tải dữ liệu'
            : 'Không tìm thấy yêu cầu thanh toán'}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/finance/payment-requests">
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/finance/payment-requests">
              <IconArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold">
                Chi tiết yêu cầu thanh toán
              </h1>
              <PaymentRequestStatusBadge status={paymentRequest.status} />
            </div>
            <p className="text-muted-foreground mt-1">
              Tạo ngày {formatDate(paymentRequest.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleExportExcel}
            disabled={isExporting}
          >
            <IconDownload className="mr-2 h-4 w-4" />
            {isExporting ? 'Đang xuất...' : 'Xuất phiếu đề nghị (Excel)'}
          </Button>
          <ApprovalActionButtons
            paymentRequest={paymentRequest}
            onSuccess={() => refetch()}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Request Details */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin yêu cầu</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Amount */}
            <div>
              <p className="text-sm text-muted-foreground">Số tiền</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(paymentRequest.amount)}
              </p>
              <p className="text-sm text-muted-foreground italic mt-1">
                {numberToVietnameseWords(paymentRequest.amount)}
              </p>
            </div>

            <Separator />

            {/* Project */}
            <div>
              <p className="text-sm text-muted-foreground">Dự án</p>
              <p className="font-medium">
                {paymentRequest.project?.code} - {paymentRequest.project?.name}
              </p>
            </div>

            {/* Partner */}
            <div>
              <p className="text-sm text-muted-foreground">Nhà cung cấp</p>
              <p className="font-medium">{paymentRequest.partner?.name}</p>
            </div>

            {/* Invoice Link */}
            {paymentRequest.invoice && (
              <div>
                <p className="text-sm text-muted-foreground">
                  Hóa đơn liên quan
                </p>
                <Link
                  to="/finance/invoices/$invoiceId"
                  params={{ invoiceId: paymentRequest.invoice.id }}
                  className="inline-flex items-center gap-2 font-medium text-primary hover:underline"
                >
                  <IconFileInvoice className="h-4 w-4" />
                  {paymentRequest.invoice.invoiceNumber}
                  {' - '}
                  {formatCurrency(paymentRequest.invoice.totalAmount)}
                </Link>
              </div>
            )}

            {/* Payment Method */}
            {paymentRequest.paymentMethod && (
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <IconCreditCard className="h-4 w-4" />
                  Phương thức thanh toán
                </p>
                <p className="font-medium">
                  {PAYMENT_METHOD_LABELS[paymentRequest.paymentMethod]}
                </p>
              </div>
            )}

            <Separator />

            {/* Content */}
            <div>
              <p className="text-sm text-muted-foreground">Nội dung</p>
              <p className="whitespace-pre-wrap">{paymentRequest.content}</p>
            </div>

            <Separator />

            {/* Creator with Department */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground flex items-center gap-1">
                  <IconUser className="h-4 w-4" />
                  Người tạo
                </p>
                <p className="font-medium">
                  {paymentRequest.creator?.name || 'N/A'}
                  {paymentRequest.creator?.department && (
                    <span className="text-muted-foreground">
                      {' - '}
                      {paymentRequest.creator.department}
                    </span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Ngày tạo</p>
                <p className="font-medium">
                  {formatDate(paymentRequest.createdAt)}
                </p>
              </div>
            </div>

            {/* Approver (if approved/rejected) */}
            {paymentRequest.approvedBy && (
              <>
                <Separator />
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Người duyệt</p>
                    <p className="font-medium">
                      {paymentRequest.approver?.name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Ngày duyệt</p>
                    <p className="font-medium">
                      {paymentRequest.approvedAt
                        ? formatDate(paymentRequest.approvedAt)
                        : 'N/A'}
                    </p>
                  </div>
                </div>
              </>
            )}

            {/* Comment */}
            {paymentRequest.comment && (
              <>
                <Separator />
                <div>
                  <p className="text-sm text-muted-foreground">
                    Ghi chú phê duyệt
                  </p>
                  <p className="whitespace-pre-wrap">
                    {paymentRequest.comment}
                  </p>
                </div>
              </>
            )}

            {/* Rejection Reason */}
            {paymentRequest.status === 'REJECTED' &&
              paymentRequest.rejectionReason && (
                <>
                  <Separator />
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-red-700 mb-1">
                      Lý do từ chối
                    </p>
                    <p className="text-red-600 whitespace-pre-wrap">
                      {paymentRequest.rejectionReason}
                    </p>
                  </div>
                </>
              )}
          </CardContent>
        </Card>

        {/* Right Column - Split into Attachments and Timeline */}
        <div className="space-y-6">
          {/* Attachments Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <IconPaperclip className="h-5 w-5" />
                File đính kèm
              </CardTitle>
              {canEditFiles && (
                <>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isAddingFiles}
                  >
                    <IconPaperclip className="mr-2 h-4 w-4" />
                    {isAddingFiles ? 'Đang tải...' : 'Thêm file'}
                  </Button>
                </>
              )}
            </CardHeader>
            <CardContent>
              {paymentRequest.files && paymentRequest.files.length > 0 ? (
                <div className="space-y-2">
                  {paymentRequest.files.map((file: PaymentRequestFile) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between rounded-md border p-3 hover:bg-muted/50"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {getFileIcon(file.fileName)}
                        <div className="min-w-0">
                          <p className="font-medium truncate">
                            {file.fileName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDate(file.createdAt)}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(file.filePath, '_blank')}
                        >
                          <IconDownload className="h-4 w-4" />
                        </Button>
                        {canEditFiles && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteFileClick(file.id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <IconTrash className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <IconPaperclip className="h-12 w-12 text-muted-foreground mb-2" />
                  <p className="text-muted-foreground">Chưa có file đính kèm</p>
                  {canEditFiles && (
                    <Button
                      variant="link"
                      onClick={() => fileInputRef.current?.click()}
                      className="mt-2"
                    >
                      Thêm file đầu tiên
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Workflow Timeline Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IconHistory className="h-5 w-5" />
                Lịch sử xử lý
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PaymentStatusTimeline logs={paymentRequest.logs || []} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete File Dialog */}
      <AlertDialog
        open={deleteFileDialogOpen}
        onOpenChange={setDeleteFileDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa file</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa file này? Hành động này không thể hoàn
              tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteFileConfirm}
              disabled={isDeletingFile}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeletingFile ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
