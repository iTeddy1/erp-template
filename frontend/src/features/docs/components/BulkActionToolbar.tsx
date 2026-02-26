import { Button } from '@/components/ui/button'
import { IconTrash, IconX } from '@tabler/icons-react'

interface BulkActionToolbarProps {
  selectedCount: number
  onDelete: () => void
  onClear: () => void
  isDeleting?: boolean
}

/**
 * Bulk Action Toolbar Component
 * Displays when documents are selected and provides bulk actions
 */
export function BulkActionToolbar({
  selectedCount,
  onDelete,
  onClear,
  isDeleting = false,
}: BulkActionToolbarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="flex items-center justify-between p-3 mb-3 bg-blue-50 border border-blue-200 rounded-lg">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-blue-900">
          Đã chọn {selectedCount} tài liệu
        </span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="destructive"
          size="sm"
          onClick={onDelete}
          disabled={isDeleting}
        >
          <IconTrash className="h-4 w-4 mr-2" />
          Xóa ({selectedCount})
        </Button>
        <Button variant="ghost" size="sm" onClick={onClear}>
          <IconX className="h-4 w-4 mr-2" />
          Bỏ chọn
        </Button>
      </div>
    </div>
  )
}
