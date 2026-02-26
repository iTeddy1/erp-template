import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import {
  IconDots,
  IconEdit,
  IconEye,
  IconFileInvoice,
  IconPlus,
  IconRefresh,
  IconTrash,
  IconTrendingDown,
  IconTrendingUp,
} from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import type { Invoice, InvoiceGroup } from '../../types'
import { useDeleteInvoice } from '../api/delete-invoice'
import { groupInvoicesByProject, useInvoices } from '../api/get-invoices'
import { InvoiceFormDialog } from './InvoiceFormDialog'
import { InvoiceStatusBadge } from './InvoiceStatusBadge'

/**
 * InvoiceGroupedPage - Global Invoice Manager with Project-based grouping
 * Route: /invoices
 */
export const InvoiceGroupedPage = () => {
  const navigate = useNavigate()
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null)
  const [expandedProjects, setExpandedProjects] = useState<string[]>([])

  // Fetch all invoices without pagination
  const { data, isLoading, error, refetch } = useInvoices()

  const { mutate: deleteInvoice, isPending: isDeleting } = useDeleteInvoice()

  // Group invoices by project
  const groupedInvoices = useMemo<InvoiceGroup[]>(() => {
    if (!data?.data) return []
    return groupInvoicesByProject(data.data)
  }, [data?.data])

  // Calculate overall totals
  const overallTotals = useMemo(() => {
    return groupedInvoices.reduce(
      (acc, group) => ({
        totalRevenue: acc.totalRevenue + group.totalRevenue,
        totalExpense: acc.totalExpense + group.totalExpense,
        invoiceCount: acc.invoiceCount + group.invoices.length,
      }),
      { totalRevenue: 0, totalExpense: 0, invoiceCount: 0 },
    )
  }, [groupedInvoices])

  const handleCreate = () => {
    setSelectedInvoice(null)
    setIsFormOpen(true)
  }

  const handleEdit = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsFormOpen(true)
  }

  const handleView = (invoice: Invoice) => {
    navigate({
      to: '/finance/invoices/$invoiceId',
      params: { invoiceId: invoice.id },
    })
  }

  const handleFormOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedInvoice(null)
    }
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

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-64" />
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-destructive mb-4">Có lỗi xảy ra khi tải dữ liệu</p>
        <Button variant="outline" onClick={() => refetch()}>
          <IconRefresh className="mr-2 h-4 w-4" />
          Thử lại
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Quản lý hóa đơn</h1>
          <p className="text-muted-foreground mt-1">
            Tổng hợp hóa đơn theo dự án
          </p>
        </div>
        <Button onClick={handleCreate}>
          <IconPlus className="mr-2 h-4 w-4" />
          Thêm hóa đơn
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-2">
            <IconFileInvoice className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">Tổng hóa đơn</span>
          </div>
          <p className="mt-2 text-2xl font-bold">
            {overallTotals.invoiceCount}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-2">
            <IconTrendingUp className="h-5 w-5 text-green-600" />
            <span className="text-sm text-muted-foreground">
              Tổng doanh thu (OUT)
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-green-600">
            {formatCurrency(overallTotals.totalRevenue)}
          </p>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <div className="flex items-center gap-2">
            <IconTrendingDown className="h-5 w-5 text-red-600" />
            <span className="text-sm text-muted-foreground">
              Tổng chi phí (IN)
            </span>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {formatCurrency(overallTotals.totalExpense)}
          </p>
        </div>
      </div>

      {/* Empty State */}
      {groupedInvoices.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-12">
          <IconFileInvoice className="h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Chưa có hóa đơn nào</h3>
          <p className="text-muted-foreground mt-1">
            Tạo hóa đơn đầu tiên để bắt đầu
          </p>
          <Button className="mt-4" onClick={handleCreate}>
            <IconPlus className="mr-2 h-4 w-4" />
            Thêm hóa đơn
          </Button>
        </div>
      )}

      {/* Grouped Invoices Accordion */}
      {groupedInvoices.length > 0 && (
        <Accordion
          type="multiple"
          value={expandedProjects}
          onValueChange={setExpandedProjects}
          className="space-y-2"
        >
          {groupedInvoices.map((group) => (
            <AccordionItem
              key={group.projectId}
              value={group.projectId}
              className="rounded-lg border bg-card"
            >
              <AccordionTrigger className="px-4 hover:no-underline">
                <div className="flex flex-1 items-center justify-between pr-4">
                  <div className="flex items-center gap-3">
                    <div className="flex flex-col items-start">
                      <span className="font-semibold">{group.projectCode}</span>
                      <span className="text-sm text-muted-foreground">
                        {group.projectName}
                      </span>
                    </div>
                    <Badge variant="outline" className="ml-2">
                      {group.invoices.length} hóa đơn
                    </Badge>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">
                        Doanh thu
                      </span>
                      <p className="font-semibold text-green-600">
                        {formatCurrency(group.totalRevenue)}
                      </p>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">
                        Chi phí
                      </span>
                      <p className="font-semibold text-red-600">
                        {formatCurrency(group.totalExpense)}
                      </p>
                    </div>
                  </div>
                </div>
              </AccordionTrigger>
              <AccordionContent className="px-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Ngày</TableHead>
                      <TableHead>Số hóa đơn</TableHead>
                      <TableHead>Loại</TableHead>
                      <TableHead>Đối tác</TableHead>
                      <TableHead className="text-right">
                        Tiền trước thuế
                      </TableHead>
                      <TableHead className="text-center">VAT</TableHead>
                      <TableHead className="text-right">Tổng tiền</TableHead>
                      <TableHead>Trạng thái</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {group.invoices.map((invoice) => (
                      <TableRow key={invoice.id}>
                        <TableCell>{formatDate(invoice.issueDate)}</TableCell>
                        <TableCell className="font-mono">
                          {invoice.invoiceNumber}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              invoice.direction === 'OUT'
                                ? 'default'
                                : 'secondary'
                            }
                          >
                            {invoice.direction === 'OUT' ? 'Đầu ra' : 'Đầu vào'}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-[150px] truncate">
                          {invoice.partner?.name || 'N/A'}
                        </TableCell>
                        <TableCell className="text-right font-mono">
                          {formatCurrency(invoice.amount)}
                        </TableCell>
                        <TableCell className="text-center">
                          {invoice.vatRate}%
                        </TableCell>
                        <TableCell
                          className={`text-right font-bold ${
                            invoice.direction === 'IN'
                              ? 'text-red-600'
                              : 'text-green-600'
                          }`}
                        >
                          {formatCurrency(invoice.totalAmount)}
                        </TableCell>
                        <TableCell>
                          <InvoiceStatusBadge status={invoice.status} />
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <IconDots className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => handleView(invoice)}
                              >
                                <IconEye className="mr-2 h-4 w-4" />
                                Xem chi tiết
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEdit(invoice)}
                              >
                                <IconEdit className="mr-2 h-4 w-4" />
                                Chỉnh sửa
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteClick(invoice)}
                                className="text-red-600"
                              >
                                <IconTrash className="mr-2 h-4 w-4" />
                                Xóa
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      )}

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
