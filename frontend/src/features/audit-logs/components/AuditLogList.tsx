import { TableWrapper } from '@/components/table/TableWrapper'
import { Badge } from '@/components/ui/badge'
import { useTableState } from '@/hooks/useTableState'
import { formatDate } from '@/lib/format-date'
import { type TableColumn } from '@/types/table'
import { useAuditLogs } from '../api/get-audit-logs'
import type { AuditLog } from '../types'

const ACTION_COLORS = {
  CREATE: 'default',
  UPDATE: 'secondary',
  DELETE: 'destructive',
  APPROVE: 'default',
  REJECT: 'destructive',
} as const

const ACTION_LABELS = {
  CREATE: 'Tạo mới',
  UPDATE: 'Cập nhật',
  DELETE: 'Xóa',
  APPROVE: 'Phê duyệt',
  REJECT: 'Từ chối',
} as const

export const AuditLogList = () => {
  const { tableState, tableActions } = useTableState({
    initialPageSize: 20,
  })

  const {
    data: auditLogsResponse,
    isLoading,
    error,
    refetch,
  } = useAuditLogs({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
  })

  const getActionLabel = (action: string): string => {
    return ACTION_LABELS[action as keyof typeof ACTION_LABELS] || action
  }

  const getActionColor = (action: string) => {
    return ACTION_COLORS[action as keyof typeof ACTION_COLORS] || 'secondary'
  }

  const columns: TableColumn<AuditLog>[] = [
    {
      id: 'timestamp',
      header: 'Thời gian',
      accessorKey: 'timestamp',
      cell: ({ row }) => (
        <div className="whitespace-nowrap">
          {formatDate(row.original.timestamp, { showTime: true })}
        </div>
      ),
    },
    {
      id: 'user',
      header: 'Người thực hiện',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.userName}</div>
          <div className="text-sm text-muted-foreground">
            {row.original.userEmail}
          </div>
        </div>
      ),
    },
    {
      id: 'action',
      header: 'Hành động',
      accessorKey: 'action',
      cell: ({ row }) => (
        <Badge variant={getActionColor(row.original.action)}>
          {getActionLabel(row.original.action)}
        </Badge>
      ),
    },
    {
      id: 'entity',
      header: 'Đối tượng',
      accessorKey: 'entity',
      cell: ({ row }) => (
        <div>
          <div className="font-medium">{row.original.entity}</div>
          <div className="text-xs text-muted-foreground font-mono">
            {row.original.entityId}
          </div>
        </div>
      ),
    },
    {
      id: 'details',
      header: 'Chi tiết',
      cell: ({ row }) => (
        <div className="max-w-[300px] truncate text-sm text-muted-foreground">
          {row.original.details || '—'}
        </div>
      ),
    },
    {
      id: 'ipAddress',
      header: 'IP',
      cell: ({ row }) => (
        <div className="text-xs font-mono text-muted-foreground">
          {row.original.ipAddress || '—'}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Nhật ký hoạt động</h1>
        <p className="text-muted-foreground mt-1">
          Theo dõi tất cả các hoạt động trong hệ thống
        </p>
      </div>

      {/* Table */}
      <TableWrapper
        data={auditLogsResponse}
        columns={columns}
        isLoading={isLoading}
        error={error}
        tableState={tableState}
        tableActions={tableActions}
        onRefetch={refetch}
        emptyState={{
          title: 'Chưa có nhật ký nào',
          description: 'Các hoạt động trong hệ thống sẽ được ghi lại tại đây',
        }}
        searchPlaceholder="Tìm kiếm theo người dùng, hành động..."
      />
    </div>
  )
}
