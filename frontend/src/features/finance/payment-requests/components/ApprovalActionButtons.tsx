import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { selectCurrentUser } from '@/store/slices/authSlice'
import {
  IconArrowBack,
  IconCash,
  IconCheck,
  IconChevronDown,
  IconX,
} from '@tabler/icons-react'
import { useState } from 'react'
import { useSelector } from 'react-redux'
import type { PaymentRequest, PaymentRequestStatus } from '../../types'
import { useUpdatePaymentRequestStatus } from '../api/approve-request'

interface ApprovalActionButtonsProps {
  paymentRequest: PaymentRequest
  onSuccess?: () => void
}

/**
 * Role-based allowed transitions
 */
const ROLE_TRANSITIONS: Record<
  string,
  {
    from: PaymentRequestStatus
    to: PaymentRequestStatus
    label: string
    isApprove: boolean
  }[]
> = {
  STAFF: [
    { from: 'DRAFT', to: 'SUBMITTED', label: 'Gửi duyệt', isApprove: true },
    { from: 'REJECTED', to: 'SUBMITTED', label: 'Gửi lại', isApprove: true },
  ],
  MANAGER: [
    {
      from: 'SUBMITTED',
      to: 'MANAGER_APPROVED',
      label: 'Duyệt',
      isApprove: true,
    },
    { from: 'SUBMITTED', to: 'REJECTED', label: 'Từ chối', isApprove: false },
  ],
  ACCOUNTANT: [
    {
      from: 'MANAGER_APPROVED',
      to: 'ACCOUNTANT_APPROVED',
      label: 'Duyệt',
      isApprove: true,
    },
    {
      from: 'MANAGER_APPROVED',
      to: 'REJECTED',
      label: 'Từ chối',
      isApprove: false,
    },
  ],
  DIRECTOR: [
    {
      from: 'ACCOUNTANT_APPROVED',
      to: 'DIRECTOR_APPROVED',
      label: 'Duyệt',
      isApprove: true,
    },
    {
      from: 'ACCOUNTANT_APPROVED',
      to: 'REJECTED',
      label: 'Từ chối',
      isApprove: false,
    },
    {
      from: 'DIRECTOR_APPROVED',
      to: 'PAID',
      label: 'Xác nhận thanh toán',
      isApprove: true,
    },
  ],
}

/**
 * Rollback options for ADMIN
 */
const ROLLBACK_OPTIONS: {
  from: PaymentRequestStatus
  to: PaymentRequestStatus
  label: string
}[] = [
  { from: 'MANAGER_APPROVED', to: 'SUBMITTED', label: 'Về Chờ duyệt' },
  {
    from: 'ACCOUNTANT_APPROVED',
    to: 'MANAGER_APPROVED',
    label: 'Về Trưởng phòng duyệt',
  },
  {
    from: 'DIRECTOR_APPROVED',
    to: 'ACCOUNTANT_APPROVED',
    label: 'Về Kế toán duyệt',
  },
  { from: 'PAID', to: 'DIRECTOR_APPROVED', label: 'Về Giám đốc duyệt' },
]

/**
 * Status labels for display
 */
const STATUS_LABELS: Record<PaymentRequestStatus, string> = {
  DRAFT: 'Nháp',
  SUBMITTED: 'Chờ duyệt',
  MANAGER_APPROVED: 'Trưởng phòng đã duyệt',
  ACCOUNTANT_APPROVED: 'Kế toán đã duyệt',
  DIRECTOR_APPROVED: 'Giám đốc đã duyệt',
  REJECTED: 'Từ chối',
  PAID: 'Đã thanh toán',
}

export const ApprovalActionButtons = ({
  paymentRequest,
  onSuccess,
}: ApprovalActionButtonsProps) => {
  const currentUser = useSelector(selectCurrentUser)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogType, setDialogType] = useState<
    'approve' | 'reject' | 'rollback'
  >('approve')
  const [targetStatus, setTargetStatus] = useState<PaymentRequestStatus | null>(
    null,
  )
  const [note, setNote] = useState('')

  const { mutate: updateStatus, isPending } = useUpdatePaymentRequestStatus()

  if (!currentUser) return null

  const userRole = currentUser.role
  const currentStatus = paymentRequest.status

  // Get allowed transitions for current user
  const getAvailableTransitions = () => {
    if (userRole === 'ADMIN') {
      // Admin can do any transition - show all applicable ones
      const allTransitions: {
        to: PaymentRequestStatus
        label: string
        isApprove: boolean
      }[] = []

      // Add normal workflow transitions based on current status
      for (const role of ['STAFF', 'MANAGER', 'ACCOUNTANT', 'DIRECTOR']) {
        const transitions = ROLE_TRANSITIONS[role] || []
        for (const t of transitions) {
          if (t.from === currentStatus) {
            allTransitions.push({
              to: t.to,
              label: t.label,
              isApprove: t.isApprove,
            })
          }
        }
      }

      return allTransitions
    }

    // Non-admin: only their allowed transitions
    const transitions = ROLE_TRANSITIONS[userRole] || []
    return transitions
      .filter((t) => t.from === currentStatus)
      .map((t) => ({ to: t.to, label: t.label, isApprove: t.isApprove }))
  }

  // Get rollback options (ADMIN only)
  const getRollbackOptions = () => {
    if (userRole !== 'ADMIN') return []

    return ROLLBACK_OPTIONS.filter((r) => r.from === currentStatus)
  }

  const availableTransitions = getAvailableTransitions()
  const rollbackOptions = getRollbackOptions()

  const approveTransitions = availableTransitions.filter(
    (t) => t.isApprove && t.to !== 'REJECTED',
  )
  const rejectTransition = availableTransitions.find((t) => t.to === 'REJECTED')

  // Handlers
  const handleApproveClick = (status: PaymentRequestStatus) => {
    setTargetStatus(status)
    setDialogType('approve')
    setNote('')
    // For approve, we can submit directly without modal
    updateStatus(
      { id: paymentRequest.id, data: { status } },
      {
        onSuccess: () => {
          onSuccess?.()
        },
      },
    )
  }

  const handleRejectClick = () => {
    setTargetStatus('REJECTED')
    setDialogType('reject')
    setNote('')
    setDialogOpen(true)
  }

  const handleRollbackClick = (status: PaymentRequestStatus) => {
    setTargetStatus(status)
    setDialogType('rollback')
    setNote('')
    setDialogOpen(true)
  }

  const handleConfirm = () => {
    if (!targetStatus) return

    // Rejection and rollback require a note
    if (
      (dialogType === 'reject' || dialogType === 'rollback') &&
      !note.trim()
    ) {
      return
    }

    updateStatus(
      {
        id: paymentRequest.id,
        data: { status: targetStatus, note: note.trim() || undefined },
      },
      {
        onSuccess: () => {
          setDialogOpen(false)
          setNote('')
          onSuccess?.()
        },
      },
    )
  }

  // No actions available
  if (
    approveTransitions.length === 0 &&
    !rejectTransition &&
    rollbackOptions.length === 0
  ) {
    return null
  }

  return (
    <>
      <div className="flex gap-2 flex-wrap">
        {/* Approve Buttons */}
        {approveTransitions.map((t) => (
          <Button
            key={t.to}
            variant="default"
            className={
              t.to === 'PAID'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-blue-600 hover:bg-blue-700'
            }
            onClick={() => handleApproveClick(t.to)}
            disabled={isPending}
          >
            {t.to === 'PAID' ? (
              <IconCash className="mr-2 h-4 w-4" />
            ) : (
              <IconCheck className="mr-2 h-4 w-4" />
            )}
            {t.label}
          </Button>
        ))}

        {/* Reject Button */}
        {rejectTransition && (
          <Button
            variant="destructive"
            onClick={handleRejectClick}
            disabled={isPending}
          >
            <IconX className="mr-2 h-4 w-4" />
            Từ chối
          </Button>
        )}

        {/* Rollback Dropdown (ADMIN only) */}
        {rollbackOptions.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={isPending}>
                <IconArrowBack className="mr-2 h-4 w-4" />
                Hoàn trả
                <IconChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {rollbackOptions.map((r) => (
                <DropdownMenuItem
                  key={r.to}
                  onClick={() => handleRollbackClick(r.to)}
                >
                  {r.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Rejection / Rollback Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {dialogType === 'reject'
                ? 'Từ chối yêu cầu thanh toán'
                : 'Hoàn trả trạng thái'}
            </DialogTitle>
            <DialogDescription>
              {dialogType === 'reject' ? (
                'Vui lòng nhập lý do từ chối yêu cầu thanh toán này.'
              ) : (
                <>
                  Hoàn trả về trạng thái:{' '}
                  <strong>
                    {targetStatus ? STATUS_LABELS[targetStatus] : ''}
                  </strong>
                  <br />
                  Vui lòng nhập lý do hoàn trả.
                </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="py-4">
            <Label htmlFor="note">
              {dialogType === 'reject' ? 'Lý do từ chối' : 'Lý do hoàn trả'}{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                dialogType === 'reject'
                  ? 'Nhập lý do từ chối...'
                  : 'Nhập lý do hoàn trả...'
              }
              className="mt-2"
              rows={3}
            />
            {!note.trim() && (
              <p className="text-sm text-red-500 mt-1">Vui lòng nhập lý do</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button
              variant={dialogType === 'reject' ? 'destructive' : 'default'}
              onClick={handleConfirm}
              disabled={isPending || !note.trim()}
            >
              {isPending ? 'Đang xử lý...' : 'Xác nhận'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
