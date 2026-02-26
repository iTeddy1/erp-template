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
import { useTableState } from '@/hooks/useTableState'
import { formatCurrency } from '@/lib/format-currency'
import { formatDate } from '@/lib/format-date'
import { type TableColumn } from '@/types/table'
import {
  IconDots,
  IconEdit,
  IconEye,
  IconPlus,
  IconTrash,
} from '@tabler/icons-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useDeleteProject } from '../api/delete-project'
import { useProjects } from '../api/get-projects'
import type { Project } from '../types'
import { ProjectFormDialog } from './ProjectFormDialog'
import { ProjectStatusBadge } from './ProjectStatusBadge'

export const ProjectList = () => {
  const navigate = useNavigate()
  const { tableState, tableActions } = useTableState({
    initialPageSize: 10,
  })

  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)

  const {
    data: projectsResponse,
    isLoading,
    error,
    refetch,
  } = useProjects({
    page: tableState.pagination.page,
    limit: tableState.pagination.pageSize,
    search: tableState.search.query,
  })

  const { mutate: deleteProject, isPending: isDeleting } = useDeleteProject()

  const handleCreate = () => {
    setSelectedProject(null)
    setIsFormOpen(true)
  }

  const handleEdit = (project: Project) => {
    setSelectedProject(project)
    setIsFormOpen(true)
  }

  const handleDeleteClick = (project: Project) => {
    setProjectToDelete(project)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (projectToDelete) {
      deleteProject(projectToDelete.id, {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          setProjectToDelete(null)
        },
      })
    }
  }

  const handleRowClick = (project: Project) => {
    navigate({ to: '/projects/$projectId', params: { projectId: project.id } })
  }

  const columns: TableColumn<Project>[] = [
    {
      id: 'code',
      header: 'Mã dự án',
      accessorKey: 'code',
      cell: ({ row }) => (
        <span className="font-medium text-primary">{row.original.code}</span>
      ),
    },
    {
      id: 'name',
      header: 'Tên dự án',
      accessorKey: 'name',
    },
    {
      id: 'investorName',
      header: 'Chủ đầu tư',
      cell: ({ row }) => <span>{row.original.investor?.name || 'N/A'}</span>,
    },
    {
      id: 'totalValue',
      header: 'Tổng giá trị',
      accessorKey: 'totalValue',
      cell: ({ row }) => (
        <span className="font-medium">
          {formatCurrency(row.original.totalValue)}
        </span>
      ),
    },
    {
      id: 'startDate',
      header: 'Ngày bắt đầu',
      accessorKey: 'startDate',
      cell: ({ row }) => formatDate(row.original.startDate),
    },
    {
      id: 'endDate',
      header: 'Ngày kết thúc',
      accessorKey: 'endDate',
      cell: ({ row }) => formatDate(row.original.endDate),
    },
    {
      id: 'status',
      header: 'Trạng thái',
      accessorKey: 'status',
      cell: ({ row }) => <ProjectStatusBadge status={row.original.status} />,
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              onClick={(e) => e.stopPropagation()}
              variant="ghost"
              size="icon"
            >
              <IconDots className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                handleRowClick(row.original)
              }}
            >
              <IconEye className="mr-2 h-4 w-4" />
              Xem
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                handleEdit(row.original)
              }}
            >
              <IconEdit className="mr-2 h-4 w-4" />
              Chỉnh sửa
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onSelect={() => {
                handleDeleteClick(row.original)
              }}
            >
              <IconTrash className="mr-2 h-4 w-4" />
              Xóa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <>
      <TableWrapper
        data={projectsResponse}
        isLoading={isLoading}
        error={error}
        onRefetch={refetch}
        columns={columns}
        tableState={tableState}
        tableActions={tableActions}
        headerActions={
          <Button onClick={handleCreate}>
            <IconPlus className="mr-2 h-4 w-4" />
            Thêm dự án
          </Button>
        }
        renderRow={(project, cols) => (
          <tr
            key={project.id}
            onClick={() => {
              if (cols.at(-1)?.id !== 'actions') handleRowClick(project)
            }}
            className="cursor-pointer hover:bg-accent/50 transition-colors"
          >
            {cols.map((col) => (
              <td key={col.id} className="px-4 py-3 text-sm">
                {col.cell
                  ? col.cell({ row: { original: project } } as any)
                  : (project as any)[col.accessorKey || '']}
              </td>
            ))}
          </tr>
        )}
      />

      <ProjectFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        project={selectedProject}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa dự án</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa dự án{' '}
              <strong>{projectToDelete?.name}</strong>? Hành động này không thể
              hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Hủy</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Đang xóa...' : 'Xóa'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
