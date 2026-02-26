import { formatDate } from '@/lib/format-date'
import { cn } from '@/lib/utils'
import {
  IconArrowBack,
  IconCash,
  IconCheck,
  IconClock,
  IconSend,
  IconX,
} from '@tabler/icons-react'
import type { PaymentRequestLog } from '../../types'

interface PaymentStatusTimelineProps {
  logs: PaymentRequestLog[]
  className?: string
}

/**
 * Status order for determining rollback
 */
const STATUS_ORDER = [
  'DRAFT',
  'SUBMITTED',
  'MANAGER_APPROVED',
  'ACCOUNTANT_APPROVED',
  'DIRECTOR_APPROVED',
  'PAID',
]

/**
 * Get action label in Vietnamese
 */
const getActionLabel = (log: PaymentRequestLog): string => {
  const { action, toStatus, user } = log
  const userName = user?.name || 'Người dùng'

  switch (action) {
    case 'REJECTED':
      return `${userName} đã từ chối`
    case 'ROLLBACK':
      return `${userName} đã hoàn trả về trạng thái trước`
    case 'APPROVED':
      if (toStatus === 'MANAGER_APPROVED') {
        return `Trưởng phòng ${userName} đã duyệt`
      }
      if (toStatus === 'ACCOUNTANT_APPROVED') {
        return `Kế toán ${userName} đã duyệt`
      }
      if (toStatus === 'DIRECTOR_APPROVED') {
        return `Giám đốc ${userName} đã duyệt`
      }
      return `${userName} đã duyệt`
    case 'PAID':
      return `${userName} đã xác nhận thanh toán`
    case 'STATUS_CHANGE':
      if (toStatus === 'SUBMITTED') {
        return `${userName} đã gửi yêu cầu`
      }
      return `${userName} đã thay đổi trạng thái`
    default:
      return `${userName} đã thực hiện hành động`
  }
}

/**
 * Determine if a log entry is a rollback (going backward in workflow)
 */
const isRollback = (log: PaymentRequestLog): boolean => {
  if (log.action === 'ROLLBACK') return true
  if (!log.fromStatus || !log.toStatus) return false

  const fromIndex = STATUS_ORDER.indexOf(log.fromStatus)
  const toIndex = STATUS_ORDER.indexOf(log.toStatus)

  // If toStatus is REJECTED, it's not a rollback - it's a rejection
  if (log.toStatus === 'REJECTED') return false

  return fromIndex > toIndex
}

/**
 * Get icon for timeline entry
 */
const getTimelineIcon = (log: PaymentRequestLog) => {
  if (log.action === 'REJECTED' || log.toStatus === 'REJECTED') {
    return <IconX className="h-4 w-4" />
  }
  if (isRollback(log)) {
    return <IconArrowBack className="h-4 w-4" />
  }
  if (log.toStatus === 'SUBMITTED') {
    return <IconSend className="h-4 w-4" />
  }
  if (log.toStatus === 'PAID') {
    return <IconCash className="h-4 w-4" />
  }
  if (
    ['MANAGER_APPROVED', 'ACCOUNTANT_APPROVED', 'DIRECTOR_APPROVED'].includes(
      log.toStatus || '',
    )
  ) {
    return <IconCheck className="h-4 w-4" />
  }
  return <IconClock className="h-4 w-4" />
}

/**
 * Get color classes for timeline entry
 */
const getTimelineColor = (log: PaymentRequestLog): string => {
  if (log.action === 'REJECTED' || log.toStatus === 'REJECTED') {
    return 'bg-red-500 text-white'
  }
  if (isRollback(log)) {
    return 'bg-amber-500 text-white'
  }
  if (log.toStatus === 'PAID') {
    return 'bg-green-600 text-white'
  }
  if (
    ['MANAGER_APPROVED', 'ACCOUNTANT_APPROVED', 'DIRECTOR_APPROVED'].includes(
      log.toStatus || '',
    )
  ) {
    return 'bg-green-500 text-white'
  }
  if (log.toStatus === 'SUBMITTED') {
    return 'bg-blue-500 text-white'
  }
  return 'bg-gray-400 text-white'
}

/**
 * Get line color for timeline connector
 */
const getLineColor = (log: PaymentRequestLog): string => {
  if (log.action === 'REJECTED' || log.toStatus === 'REJECTED') {
    return 'bg-red-300'
  }
  if (isRollback(log)) {
    return 'bg-amber-300'
  }
  return 'bg-green-300'
}

export const PaymentStatusTimeline = ({
  logs,
  className,
}: PaymentStatusTimelineProps) => {
  if (!logs || logs.length === 0) {
    return (
      <div className={cn('text-sm text-muted-foreground italic', className)}>
        Chưa có lịch sử xử lý
      </div>
    )
  }

  // Sort logs by createdAt ascending (oldest first for timeline display)
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  )

  return (
    <div className={cn('relative', className)}>
      <div className="space-y-0">
        {sortedLogs.map((log, index) => {
          const isLast = index === sortedLogs.length - 1
          const isRejection =
            log.action === 'REJECTED' || log.toStatus === 'REJECTED'
          const isRevert = isRollback(log)

          return (
            <div key={log.id} className="relative flex gap-4">
              {/* Timeline Line */}
              {!isLast && (
                <div
                  className={cn(
                    'absolute left-[15px] top-8 w-0.5 h-[calc(100%-8px)]',
                    getLineColor(log),
                  )}
                />
              )}

              {/* Icon */}
              <div
                className={cn(
                  'relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
                  getTimelineColor(log),
                )}
              >
                {getTimelineIcon(log)}
              </div>

              {/* Content */}
              <div className={cn('flex-1 pb-6', isLast && 'pb-0')}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p
                      className={cn(
                        'font-medium',
                        isRejection && 'text-red-600',
                        isRevert && 'text-amber-600',
                      )}
                    >
                      {getActionLabel(log)}
                      {isRevert && !isRejection && (
                        <span className="ml-2 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded">
                          Hoàn trả
                        </span>
                      )}
                    </p>
                    {log.note && (
                      <p
                        className={cn(
                          'mt-1 text-sm',
                          isRejection
                            ? 'text-red-600 bg-red-50 p-2 rounded border border-red-200'
                            : 'text-muted-foreground',
                        )}
                      >
                        {isRejection && (
                          <span className="font-medium">Lý do: </span>
                        )}
                        {log.note}
                      </p>
                    )}
                  </div>
                  <time className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatDate(log.createdAt, { showTime: true })}
                  </time>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
