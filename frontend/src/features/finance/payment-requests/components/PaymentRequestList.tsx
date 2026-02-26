import { TableWrapper } from '@/components/table/TableWrapper'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useTableState } from '@/hooks/useTableState'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import { type TableColumn } from '@/types/table'
import {
  IconCheck,
  IconDots,
  IconEdit,
  IconEye,
  IconPlus,
  IconX,
} from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import type { PaymentRequest } from '../../types'
import { useApprovePaymentRequest } from '../api/approve-request'
import { usePaymentRequests } from '../api/get-payment-requests'
import { PaymentRequestFormDialog } from './PaymentRequestFormDialog'
import { PaymentRequestStatusBadge } from './PaymentRequestStatusBadge'

type ApprovalAction = 'APPROVED' | 'REJECTED'

export const PaymentRequestList = () => {
  const navigate = useNavigate()
  const { tableState, tableActions } = useTableState({
    initialPageSize: 10,
  })

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(
    null,
  )
  const [approvalAction, setApprovalAction] =
    useState<ApprovalAction>('APPROVED')
  const [approvalComment, setApprovalComment] = useState('')

  const {
    data: paymentRequestsResponse,
    isLoading,
    error,
    refetch,
  } = usePaymentRequests({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
  })

  const { mutate: approvePaymentRequest, isPending: isApproving } =
    useApprovePaymentRequest()

  const handleCreate = () => {
    setIsFormOpen(true)
  }

  const handleViewDetail = (request: PaymentRequest) => {
    navigate({
      to: '/finance/payment-requests/$paymentRequestId',
      params: { paymentRequestId: request.id },
    })
  }

  const handleEditPaymentRequest = (request: PaymentRequest) => {
    setSelectedRequest(request)
    setIsFormOpen(true)
  }

  const handleApproveClick = (request: PaymentRequest) => {
    setSelectedRequest(request)
    setApprovalAction('APPROVED')
    setApprovalComment('')
    setApprovalDialogOpen(true)
  }

  const handleRejectClick = (request: PaymentRequest) => {
    setSelectedRequest(request)
    setApprovalAction('REJECTED')
    setApprovalComment('')
    setApprovalDialogOpen(true)
  }

  const handleApprovalConfirm = () => {
    if (selectedRequest) {
      approvePaymentRequest(
        {
          id: selectedRequest.id,
          data: {
            status: approvalAction,
            comment: approvalComment || undefined,
          },
        },
        {
          onSuccess: () => {
            setApprovalDialogOpen(false)
            setSelectedRequest(null)
            setApprovalComment('')
          },
        },
      )
    }
  }

  const columns: TableColumn<PaymentRequest>[] = [
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      accessorKey: 'createdAt',
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      id: 'project',
      header: 'Dự án',
      cell: ({ row }) => (
        <div className="max-w-[200px] truncate">
          {row.original.project?.code} - {row.original.project?.name}
        </div>
      ),
    },
    {
      id: 'partner',
      header: 'Nhà cung cấp/Chủ đầu tư',
      cell: ({ row }) => (
        <div className="max-w-[180px] truncate">
          {row.original.partner?.name}
        </div>
      ),
    },
    {
      id: 'amount',
      header: 'Số tiền',
      accessorKey: 'amount',
      cell: ({ row }) => (
        <div className="font-semibold">
          {formatCurrency(row.original.amount)}
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      accessorKey: 'status',
      cell: ({ row }) => (
        <PaymentRequestStatusBadge status={row.original.status} />
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const isSubmitted = row.original.status === 'SUBMITTED'

        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <IconDots className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => handleViewDetail(row.original)}>
                <IconEye className="mr-2 h-4 w-4" />
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleEditPaymentRequest(row.original)}
              >
                <IconEdit className="mr-2 h-4 w-4" />
                Chỉnh sửa
              </DropdownMenuItem>
              {isSubmitted && (
                <>
                  <DropdownMenuItem
                    onClick={() => handleApproveClick(row.original)}
                    className="text-green-600"
                  >
                    <IconCheck className="mr-2 h-4 w-4" />
                    Duyệt
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleRejectClick(row.original)}
                    className="text-red-600"
                  >
                    <IconX className="mr-2 h-4 w-4" />
                    Từ chối
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Yêu cầu thanh toán</h1>
          <p className="text-muted-foreground mt-1">
            Quản lý các yêu cầu thanh toán và phê duyệt
          </p>
        </div>
        <Button onClick={handleCreate}>
          <IconPlus className="mr-2 h-4 w-4" />
          Tạo yêu cầu
        </Button>
      </div>

      {/* Table */}
      <TableWrapper
        data={paymentRequestsResponse}
        columns={columns}
        isLoading={isLoading}
        error={error}
        tableState={tableState}
        tableActions={tableActions}
        onRefetch={refetch}
        emptyState={{
          title: 'Chưa có yêu cầu thanh toán nào',
          description: 'Tạo yêu cầu thanh toán đầu tiên để bắt đầu',
        }}
      />

      {/* Form Dialog */}
      <PaymentRequestFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        paymentRequest={selectedRequest}
      />

      {/* Approval/Rejection Dialog */}
      <AlertDialog
        open={approvalDialogOpen}
        onOpenChange={setApprovalDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {approvalAction === 'APPROVED'
                ? 'Xác nhận duyệt yêu cầu'
                : 'Xác nhận từ chối yêu cầu'}
            </AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-4">
                <p>
                  {approvalAction === 'APPROVED'
                    ? 'Bạn có chắc chắn muốn duyệt yêu cầu thanh toán này?'
                    : 'Bạn có chắc chắn muốn từ chối yêu cầu thanh toán này?'}
                </p>
                <div className="space-y-2">
                  <Label htmlFor="comment">Ghi chú (Tùy chọn)</Label>
                  <Textarea
                    id="comment"
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    placeholder="Nhập ghi chú nếu cần"
                    rows={3}
                  />
                </div>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleApprovalConfirm}
              disabled={isApproving}
              className={
                approvalAction === 'APPROVED'
                  ? 'bg-green-600 hover:bg-green-700'
                  : 'bg-red-600 hover:bg-red-700'
              }
            >
              {isApproving
                ? 'Đang xử lý...'
                : approvalAction === 'APPROVED'
                  ? 'Duyệt'
                  : 'Từ chối'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
