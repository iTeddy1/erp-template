import { Plus } from 'lucide-react'
import { useState } from 'react'

import { TableWrapper } from '@/components/table/TableWrapper'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useTableState } from '@/hooks/useTableState'
import { formatDate } from '@/lib/format-date'
import type { TableColumn } from '@/types/table'
import { useUsers } from '../api/get-users'
import type { User } from '../types'
import { RoleLabels } from '../types'
import { UserFormDialog } from './UserFormDialog'

export function UserList() {
  const [dialogOpen, setDialogOpen] = useState(false)

  const { tableState, tableActions } = useTableState({
    initialPageSize: 10,
  })

  const {
    data: usersResponse,
    isLoading,
    error,
    refetch,
  } = useUsers({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
  })

  const columns: TableColumn<User>[] = [
    {
      id: 'name',
      header: 'Tên',
      accessorKey: 'name',
    },
    {
      id: 'email',
      header: 'Email',
      accessorKey: 'email',
    },
    {
      id: 'department',
      header: 'Phòng ban',
      accessorKey: 'department',
      cell: ({ row }) => {
        const user = row.original
        return <span>{user.department}</span>
      },
    },
    {
      id: 'role',
      header: 'Vai trò',
      cell: ({ row }) => {
        const user = row.original
        return <Badge variant="secondary">{RoleLabels[user.role]}</Badge>
      },
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      cell: ({ row }) => {
        const user = row.original
        return formatDate(user.createdAt)
      },
    },
  ]

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
          <p className="text-muted-foreground">
            Quản lý tài khoản người dùng trong hệ thống
          </p>
        </div>
      </div>

      <TableWrapper
        data={usersResponse}
        isLoading={isLoading}
        error={error}
        onRefetch={refetch}
        columns={columns}
        searchPlaceholder="Tìm kiếm theo tên, email..."
        tableState={tableState}
        tableActions={tableActions}
        emptyState={{
          title: 'Chưa có người dùng',
          description: 'Tạo người dùng đầu tiên để bắt đầu',
          action: (
            <Button onClick={() => setDialogOpen(true)}>
              <Plus className="mr-2 h-4 w-4" />
              Tạo người dùng
            </Button>
          ),
        }}
        headerActions={
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Tạo người dùng
          </Button>
        }
      />

      <UserFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  )
}
