import { Eye, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { TableWrapper } from '@/components/table/TableWrapper'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTableState } from '@/hooks/useTableState'
import { formatDate } from '@/lib/format-date'
import type { TableColumn } from '@/types/table'
import { useDeletePartner } from '../api/delete-partner'
import { usePartners } from '../api/get-partners'
import { PARTNER_TYPE_LABELS, type Partner, type PartnerType } from '../types'
import { PartnerDetailDialog } from './PartnerDetailDialog'
import { PartnerFormDialog } from './PartnerFormDialog'

export function PartnerList() {
  const [currentTab, setCurrentTab] = useState<PartnerType>('INVESTOR')
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [detailDialogOpen, setDetailDialogOpen] = useState(false)
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null)

  // Separate table states for INVESTOR, SUPPLIER, CONTRACTOR tabs
  const investorTableState = useTableState({ initialPageSize: 10 })
  const supplierTableState = useTableState({ initialPageSize: 10 })
  const contractorTableState = useTableState({ initialPageSize: 10 })

  const currentTableState = {
    INVESTOR: investorTableState,
    SUPPLIER: supplierTableState,
    CONTRACTOR: contractorTableState,
  }

  const { tableState, tableActions } = currentTableState[currentTab]

  // Fetch partners with current table state
  const {
    data: partnersResponse,
    isLoading,
    error,
    refetch,
  } = usePartners({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
    type: currentTab,
  })

  const { mutate: deletePartner, isPending: isDeleting } = useDeletePartner()

  // Handle edit
  const handleEdit = (partner: Partner) => {
    setSelectedPartner(partner)
    setEditDialogOpen(true)
  }

  // Handle view detail
  const handleViewDetail = (partner: Partner) => {
    setSelectedPartner(partner)
    setDetailDialogOpen(true)
  }

  // Handle delete with confirmation
  const handleDelete = (partner: Partner) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa nhà cung cấp/chủ đầu tư "${partner.name}"?`,
      )
    ) {
      deletePartner(partner.id)
    }
  }

  // Define table columns
  const columns: TableColumn<Partner>[] = [
    {
      id: 'name',
      header: 'Tên',
      accessorKey: 'name',
    },
    {
      id: 'taxCode',
      header: 'Mã số thuế',
      accessorKey: 'taxCode',
    },
    {
      id: 'address',
      header: 'Địa chỉ',
      accessorKey: 'address',
      cell: ({ row }) => {
        const partner = row.original
        return (
          <span className="max-w-xs truncate block" title={partner.address}>
            {partner.address}
          </span>
        )
      },
    },
    {
      id: 'createdAt',
      header: 'Ngày tạo',
      cell: ({ row }) => {
        const partner = row.original
        return formatDate(partner.createdAt)
      },
    },
    {
      id: 'actions',
      header: 'Thao tác',
      cell: ({ row }) => {
        const partner = row.original
        return (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-8 w-8 p-0">
                <span className="sr-only">Mở menu</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="1" />
                  <circle cx="12" cy="5" r="1" />
                  <circle cx="12" cy="19" r="1" />
                </svg>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Thao tác</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleViewDetail(partner)}>
                <Eye className="mr-2 h-4 w-4" />
                Xem chi tiết
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleEdit(partner)}>
                <Pencil className="mr-2 h-4 w-4" />
                Chỉnh sửa
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDelete(partner)}
                className="text-red-600"
                disabled={isDeleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Xóa
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      },
    },
  ]

  const renderTable = () => (
    <TableWrapper
      data={partnersResponse}
      columns={columns}
      isLoading={isLoading}
      error={error}
      tableState={tableState}
      tableActions={tableActions}
      onRefetch={refetch}
      emptyState={{
        title: `Chưa có ${PARTNER_TYPE_LABELS[currentTab]} nào`,
        description: `Tạo ${PARTNER_TYPE_LABELS[currentTab]} đầu tiên để bắt đầu`,
      }}
    />
  )

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            Quản lý {PARTNER_TYPE_LABELS[currentTab]}
          </h1>
          <p className="text-muted-foreground">
            Quản lý thông tin {PARTNER_TYPE_LABELS[currentTab]}
          </p>
        </div>
        <div>
          <Button onClick={() => setCreateDialogOpen(true)}>
            Thêm {PARTNER_TYPE_LABELS[currentTab]}
          </Button>
        </div>
      </div>

      {/* Tabs for INVESTOR, SUPPLIER, and CONTRACTOR partners */}
      <Tabs
        value={currentTab}
        onValueChange={(value) => setCurrentTab(value as PartnerType)}
      >
        <TabsList>
          <TabsTrigger value="INVESTOR">Chủ đầu tư</TabsTrigger>
          <TabsTrigger value="SUPPLIER">Nhà cung cấp</TabsTrigger>
          <TabsTrigger value="CONTRACTOR">Nhà thầu</TabsTrigger>
        </TabsList>

        <TabsContent value="INVESTOR" className="mt-4">
          {renderTable()}
        </TabsContent>

        <TabsContent value="SUPPLIER" className="mt-4">
          {renderTable()}
        </TabsContent>

        <TabsContent value="CONTRACTOR" className="mt-4">
          {renderTable()}
        </TabsContent>
      </Tabs>

      {/* Create Dialog */}
      <PartnerFormDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
      />

      {/* Edit Dialog */}
      <PartnerFormDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        partner={selectedPartner}
      />

      {/* Detail Dialog */}
      <PartnerDetailDialog
        open={detailDialogOpen}
        onOpenChange={setDetailDialogOpen}
        partnerId={selectedPartner?.id || ''}
      />
    </div>
  )
}
