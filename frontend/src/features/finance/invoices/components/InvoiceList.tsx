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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useTableState } from '@/hooks/useTableState'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import { type TableColumn } from '@/types/table'
import { IconDots, IconEdit, IconPlus, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import type { Invoice, InvoiceDirection } from '../../types'
import { useDeleteInvoice } from '../api/delete-invoice'
import { useInvoices } from '../api/get-invoices'
import { InvoiceFormDialog } from './InvoiceFormDialog'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

export const InvoiceList = () => {
  const [currentTab, setCurrentTab] = useState<InvoiceDirection>('IN')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null)

  // Separate table states for IN and OUT tabs
  const inTableState = useTableState({ initialPageSize: 10 })
  const outTableState = useTableState({ initialPageSize: 10 })

  const currentTableState = currentTab === 'IN' ? inTableState : outTableState
  const { tableState, tableActions } = currentTableState

  const {
    data: invoicesResponse,
    isLoading,
    error,
    refetch,
  } = useInvoices({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
    direction: currentTab,
  })

  const { mutate: deleteInvoice, isPending: isDeleting } = useDeleteInvoice()

  const handleCreate = () => {
    setSelectedInvoice(null)
    setIsFormOpen((open) => !open)
  }

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsFormOpen((open) => !open)
  }

  const handleFormOpenChange = (open: boolean) => {
    setSelectedInvoice(null)
    setIsFormOpen(open)
  }

  const handleDeleteClick = (invoice: Invoice) => {
    setInvoiceToDelete(invoice)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (invoiceToDelete) {
      deleteInvoice(invoiceToDelete.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          setInvoiceToDelete(null)
        },
      })
    }
  }

  const columns: TableColumn<Invoice>[] = [
    {
      id: 'issueDate',
      header: 'Ngày phát hành',
      accessorKey: 'issueDate',
      cell: ({ row }) => formatDate(row.original.issueDate),
    },
    {
      id: 'invoiceNumber',
      header: 'Số hóa đơn',
      accessorKey: 'invoiceNumber',
      cell: ({ row }) => (
        <div className="font-mono">{row.original.invoiceNumber}</div>
      ),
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
      header: 'Tiền trước thuế',
      accessorKey: 'amount',
      cell: ({ row }) => (
        <div className="font-mono">{formatCurrency(row.original.amount)}</div>
      ),
    },
    {
      id: 'vatRate',
      header: 'VAT',
      accessorKey: 'vatRate',
      cell: ({ row }) => <div>{row.original.vatRate}%</div>,
    },
    {
      id: 'totalAmount',
      header: 'Tổng tiền',
      accessorKey: 'totalAmount',
      cell: ({ row }) => (
        <div
          className={`font-bold ${
            row.original.direction === 'IN' ? 'text-red-600' : 'text-green-600'
          }`}
        >
          {formatCurrency(row.original.totalAmount)}
        </div>
      ),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      accessorKey: 'status',
      cell: ({ row }) => <InvoiceStatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <IconDots className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleEdit(row.original)}>
              <IconEdit className="mr-2 h-4 w-4" />
              Chỉnh sửa
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleDeleteClick(row.original)}
              className="text-red-600"
            >
              <IconTrash className="mr-2 h-4 w-4" />
              Xóa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  const renderTable = () => (
    <TableWrapper
      data={invoicesResponse}
      columns={columns}
      isLoading={isLoading}
      error={error}
      tableState={tableState}
      tableActions={tableActions}
      onRefetch={refetch}
      emptyState={{
        title: 'Chưa có hóa đơn nào',
        description: 'Tạo hóa đơn đầu tiên để bắt đầu',
      }}
    />
  )

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý hóa đơn</h1>
          <p className="text-muted-foreground mt-1">
            Quản lý hóa đơn đầu vào và đầu ra
          </p>
        </div>
        <Button onClick={handleCreate}>
          <IconPlus className="mr-2 h-4 w-4" />
          Thêm hóa đơn
        </Button>
      </div>

      {/* Tabs for IN and OUT invoices */}
      <Tabs
        value={currentTab}
        onValueChange={(value) => setCurrentTab(value as InvoiceDirection)}
      >
        <TabsList>
          <TabsTrigger value="IN">Hóa đơn đầu vào (Chi phí)</TabsTrigger>
          <TabsTrigger value="OUT">Hóa đơn đầu ra (Doanh thu)</TabsTrigger>
        </TabsList>

        <TabsContent value="IN" className="mt-4">
          {renderTable()}
        </TabsContent>

        <TabsContent value="OUT" className="mt-4">
          {renderTable()}
        </TabsContent>
      </Tabs>

      {/* Form Dialog */}
      <InvoiceFormDialog
        open={isFormOpen}
        onOpenChange={handleFormOpenChange}
        invoice={selectedInvoice}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa hóa đơn</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa hóa đơn số{' '}
              {invoiceToDelete?.invoiceNumber}? Hành động này không thể hoàn
              tác.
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
