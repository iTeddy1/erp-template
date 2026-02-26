import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import type { ProjectDocTreeItem } from '../types'
import { DocumentRow } from './DocumentRow'

/**
 * DocumentTable Props - Pure Presentation Component
 * All data and callbacks are passed from parent container
 */
interface DocumentTableProps {
  /** Document tree data */
  data: ProjectDocTreeItem[]
  /** Callback when document field is updated */
  onUpdate: (
    _docId: string,
    _field: string,
    _value: string | null | boolean,
  ) => void
  /** Callback when generate document is clicked */
  onGenerate: (_docId: string) => void
  /** ID of document currently being generated */
  generatingDocId?: string
  /** Callback when docs are reordered */
  onReorder: (_items: Array<{ id: string; sortOrder: number }>) => void
  /** Callback when delete is clicked */
  onDelete: (_docId: string) => void
  /** Callback when upload template is clicked */
  onUploadTemplate: (_docId: string, _file: File) => void
  /** ID of document being deleted */
  deletingDocId?: string
  /** Selected document IDs */
  selectedIds?: Set<string>
  /** Callback when selection changes */
  onSelectionChange?: (_selectedIds: Set<string>) => void
}

/**
 * DocumentTable - Pure Presentation Component with Drag & Drop
 * Renders the document tree table structure
 * All state management and data fetching handled by parent container
 */
export function DocumentTable({
  data,
  onUpdate,
  onGenerate,
  generatingDocId,
  onReorder,
  onDelete,
  onUploadTemplate,
  deletingDocId,
  selectedIds = new Set(),
  onSelectionChange,
}: DocumentTableProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement before drag starts
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const oldIndex = data.findIndex((item) => item.id === active.id)
      const newIndex = data.findIndex((item) => item.id === over.id)

      if (oldIndex !== -1 && newIndex !== -1) {
        // Create new order
        const newData = [...data]
        const [removed] = newData.splice(oldIndex, 1)
        newData.splice(newIndex, 0, removed)

        // Generate reorder payload with new sortOrder values
        const items = newData.map((item, index) => ({
          id: item.id,
          sortOrder: index + 1,
        }))

        onReorder(items)
      }
    }
  }

  // Handle select all/none
  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return

    if (checked) {
      const allIds = new Set(data.map((doc) => doc.id))
      onSelectionChange(allIds)
    } else {
      onSelectionChange(new Set())
    }
  }

  // Handle individual selection
  const handleSelectOne = (docId: string, checked: boolean) => {
    if (!onSelectionChange) return

    const newSelection = new Set(selectedIds)
    if (checked) {
      newSelection.add(docId)
    } else {
      newSelection.delete(docId)
    }
    onSelectionChange(newSelection)
  }

  const isAllSelected = data.length > 0 && selectedIds.size === data.length
  const isSomeSelected = selectedIds.size > 0 && selectedIds.size < data.length

  return (
    <div className="border rounded-lg overflow-hidden">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              {onSelectionChange && (
                <TableHead className="w-[40px]">
                  <Checkbox
                    checked={
                      isAllSelected ||
                      (isSomeSelected ? 'indeterminate' : false)
                    }
                    onCheckedChange={handleSelectAll}
                    aria-label="Select all"
                  />
                </TableHead>
              )}
              <TableHead className="w-[40px]"></TableHead>
              <TableHead className="w-[80px] text-center">STT</TableHead>
              <TableHead className="min-w-[300px]">Nội dung</TableHead>
              <TableHead className="w-[120px]">Số văn bản</TableHead>
              <TableHead className="w-[120px]">Ngày ký</TableHead>
              <TableHead className="w-[150px]">Người ký</TableHead>
              <TableHead className="w-[160px] text-center">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <SortableContext
              items={data.map((doc) => doc.id)}
              strategy={verticalListSortingStrategy}
            >
              {data.map((doc) => (
                <DocumentRow
                  key={doc.id}
                  doc={doc}
                  onUpdate={onUpdate}
                  onGenerate={onGenerate}
                  isGenerating={generatingDocId === doc.id}
                  onDelete={onDelete}
                  onUploadTemplate={onUploadTemplate}
                  isDeleting={deletingDocId === doc.id}
                  isSelected={selectedIds.has(doc.id)}
                  onSelect={onSelectionChange ? handleSelectOne : undefined}
                />
              ))}
            </SortableContext>
          </TableBody>
        </Table>
      </DndContext>
    </div>
  )
}

export default DocumentTable
