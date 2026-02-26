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
import { formatDate } from '@/lib/format-date'
import { IconDots, IconDownload, IconEye, IconTrash } from '@tabler/icons-react'
import { useState } from 'react'
import { useDeletePhaseDoc } from '../api/phase-docs'
import type { PhaseDoc, PhaseDocFileType } from '../types'
import { getFileTypeIcon } from './PhaseDocForm'

const variants: Record<string, 'default' | 'secondary' | 'destructive'> = {
  PENDING: 'secondary',
  APPROVED: 'default',
  REJECTED: 'destructive',
}

const labels: Record<string, string> = {
  PENDING: 'Chờ duyệt',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
}

/**
 * Status Badge Component
 */
const PhaseDocStatusBadge = ({ status }: { status: string }) => {
  return (
    <Badge variant={variants[status] || 'secondary'}>
      {labels[status] || status}
    </Badge>
  )
}

/**
 * File Type Badge Component
 */
const FileTypeBadge = ({ fileType }: { fileType: PhaseDocFileType }) => {
  const colors: Record<PhaseDocFileType, string> = {
    PDF: 'bg-red-100 text-red-700',
    WORD: 'bg-blue-100 text-blue-700',
    IMAGE: 'bg-green-100 text-green-700',
    OTHER: 'bg-gray-100 text-gray-700',
  }

  return (
    <span
      className={`text-xs px-2 py-0.5 rounded font-medium ${colors[fileType]}`}
    >
      {fileType}
    </span>
  )
}

/**
 * Get file preview URL
 */
const getFilePreviewUrl = (filePath: string) => {
  const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000'
  return `${baseUrl}/uploads/phase-docs/${filePath}`
}

/**
 * Phase Doc List Item Props
 */
interface PhaseDocListItemProps {
  doc: PhaseDoc
  projectId: string
  onDelete?: () => void
}

/**
 * Phase Doc List Item Component
 */
export const PhaseDocListItem = ({
  doc,
  projectId,
  onDelete,
}: PhaseDocListItemProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const { mutate: deletePhaseDoc, isPending: isDeleting } = useDeletePhaseDoc()

  const handlePreview = () => {
    if (doc.filePath) {
      window.open(getFilePreviewUrl(doc.filePath), '_blank')
    }
  }

  const handleDownload = () => {
    if (doc.filePath) {
      const link = document.createElement('a')
      link.href = getFilePreviewUrl(doc.filePath)
      link.download = doc.name || 'download'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
    }
  }

  const handleDeleteConfirm = () => {
    deletePhaseDoc(
      { docId: doc.id, projectId },
      {
        onSuccess: () => {
          setDeleteDialogOpen(false)
          onDelete?.()
        },
      },
    )
  }

  return (
    <>
      <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent/50 transition-colors">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          {/* File Type Icon */}
          {getFileTypeIcon(doc.fileType, 'h-8 w-8 flex-shrink-0')}

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium truncate">{doc.name}</span>
              <PhaseDocStatusBadge status={doc.status} />
              <FileTypeBadge fileType={doc.fileType} />
            </div>

            {doc.description && (
              <p className="text-sm text-muted-foreground truncate">
                {doc.description}
              </p>
            )}

            <p className="text-xs text-muted-foreground">
              {formatDate(doc.createdAt, { showTime: true })}
            </p>
          </div>
        </div>

        {/* Actions */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="flex-shrink-0">
              <IconDots className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={handlePreview}>
              <IconEye className="mr-2 h-4 w-4" />
              Xem tài liệu
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDownload}>
              <IconDownload className="mr-2 h-4 w-4" />
              Tải xuống
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <IconTrash className="mr-2 h-4 w-4" />
              Xóa
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa tài liệu</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa tài liệu <strong>{doc.name}</strong>?
              File sẽ bị xóa vĩnh viễn và không thể khôi phục.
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

/**
 * Phase Doc List Props
 */
interface PhaseDocListProps {
  docs: PhaseDoc[]
  projectId: string
  emptyMessage?: string
}

/**
 * Phase Doc List Component
 */
export const PhaseDocList = ({
  docs,
  projectId,
  emptyMessage = 'Chưa có tài liệu nào',
}: PhaseDocListProps) => {
  if (docs.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        {getFileTypeIcon('OTHER', 'mx-auto h-12 w-12 mb-2 opacity-20')}
        <p>{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {docs.map((doc) => (
        <PhaseDocListItem key={doc.id} doc={doc} projectId={projectId} />
      ))}
    </div>
  )
}
