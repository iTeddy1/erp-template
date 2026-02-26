import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { TableCell, TableRow } from '@/components/ui/table'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  IconFileText,
  IconFileTypeDoc,
  IconGripVertical,
  IconLoader2,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react'
import type { ChangeEvent } from 'react'
import { useRef, useState } from 'react'
import { ProjectDocTreeItem } from '../types'

/**
 * Document Row Component with Drag & Drop support
 */
interface DocumentRowProps {
  doc: ProjectDocTreeItem
  onUpdate: (
    _docId: string,
    _field: string,
    _value: string | null | boolean,
  ) => void
  onGenerate: (_docId: string) => void
  isGenerating: boolean
  onDelete: (_docId: string) => void
  onUploadTemplate: (_docId: string, _file: File) => void
  isDeleting: boolean
  isSelected?: boolean
  onSelect?: (_docId: string, _checked: boolean) => void
}

export function DocumentRow({
  doc,
  onUpdate,
  onGenerate,
  isGenerating,
  onDelete,
  onUploadTemplate,
  isDeleting,
  isSelected = false,
  onSelect,
}: DocumentRowProps) {
  // Drag & Drop sortable
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: doc.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  // Use project doc's own fields (not standardDoc)
  const isHeader = doc.isPhaseHeader
  const hasTemplate = !!doc.templateUrl || !!doc.standardDoc?.templateUrl

  // Local state for inline editing
  const [displayOrder, setDisplayOrder] = useState(doc.displayOrder || '')
  const [content, setContent] = useState(doc.content || '')
  const [docNumber, setDocNumber] = useState(doc.docNumber || '')
  const [signedDate, setSignedDate] = useState(
    doc.signedDate ? doc.signedDate.split('T')[0] : '',
  )
  const [signer, setSigner] = useState(doc.signer || '')

  // File input ref for template upload
  const templateInputRef = useRef<HTMLInputElement>(null)

  // Handle blur to save changes
  const handleBlur = (field: string, value: string) => {
    const originalValue =
      field === 'docNumber'
        ? doc.docNumber
        : field === 'signedDate'
          ? doc.signedDate?.split('T')[0]
          : field === 'signer'
            ? doc.signer
            : field === 'content'
              ? doc.content
              : field === 'displayOrder'
                ? doc.displayOrder
                : ''

    if (value !== (originalValue || '')) {
      onUpdate(doc.id, field, value || null)
    }
  }

  // Handle template file selection
  const handleTemplateChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      onUploadTemplate(doc.id, file)
    }
    // Reset input
    if (templateInputRef.current) {
      templateInputRef.current.value = ''
    }
  }

  // Phase header row
  if (isHeader) {
    return (
      <TableRow
        ref={setNodeRef}
        style={style}
        className="bg-amber-50 hover:bg-amber-100"
      >
        {onSelect && (
          <TableCell className="w-[40px]">
            {/* Empty cell for phase headers */}
          </TableCell>
        )}
        <TableCell className="w-[40px]">
          <button
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing p-1 hover:bg-amber-200 rounded"
          >
            <IconGripVertical className="h-4 w-4 text-muted-foreground" />
          </button>
        </TableCell>
        <TableCell className="text-center">
          <Input
            value={displayOrder}
            onChange={(e) => setDisplayOrder(e.target.value)}
            onBlur={() => handleBlur('displayOrder', displayOrder)}
            className="h-7 w-16 text-center font-semibold"
          />
        </TableCell>
        <TableCell colSpan={4}>
          <div className="flex items-center gap-2">
            {doc.phaseLabel && (
              <Badge variant="outline" className="font-semibold">
                {doc.phaseLabel}
              </Badge>
            )}
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onBlur={() => handleBlur('content', content)}
              className="h-7 font-semibold flex-1"
            />
          </div>
        </TableCell>
        <TableCell className="text-center">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => onDelete(doc.id)}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <IconTrash className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Xóa dòng</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </TableCell>
      </TableRow>
    )
  }

  // Regular document row
  return (
    <TableRow ref={setNodeRef} style={style} className="hover:bg-muted/30">
      {/* Checkbox */}
      {onSelect && (
        <TableCell className="w-[40px]">
          <Checkbox
            checked={isSelected}
            onCheckedChange={(checked) => onSelect(doc.id, checked as boolean)}
            aria-label={`Select ${doc.content}`}
          />
        </TableCell>
      )}

      {/* Drag Handle */}
      <TableCell className="w-[40px]">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-muted rounded"
        >
          <IconGripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>

      {/* STT (displayOrder) - editable */}
      <TableCell className="text-center">
        <Input
          value={displayOrder}
          onChange={(e) => setDisplayOrder(e.target.value)}
          onBlur={() => handleBlur('displayOrder', displayOrder)}
          placeholder="STT"
          className="h-7 w-16 text-center text-sm"
        />
      </TableCell>

      {/* Content - editable */}
      <TableCell>
        <Input
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={() => handleBlur('content', content)}
          placeholder="Nội dung..."
          className="h-8 text-sm"
        />
      </TableCell>

      {/* Số văn bản */}
      <TableCell>
        <Input
          value={docNumber}
          onChange={(e) => setDocNumber(e.target.value)}
          onBlur={() => handleBlur('docNumber', docNumber)}
          placeholder="Số..."
          className="h-8 text-sm"
        />
      </TableCell>

      {/* Ngày ký */}
      <TableCell>
        <div className="relative">
          <Input
            type="date"
            value={signedDate}
            onChange={(e) => setSignedDate(e.target.value)}
            onBlur={() => handleBlur('signedDate', signedDate)}
            className="h-8 text-sm"
          />
        </div>
      </TableCell>

      {/* Người ký */}
      <TableCell>
        <Input
          value={signer}
          onChange={(e) => setSigner(e.target.value)}
          onBlur={() => handleBlur('signer', signer)}
          placeholder="Người ký..."
          className="h-8 text-sm"
        />
      </TableCell>

      {/* Actions */}
      <TableCell className="text-center">
        <TooltipProvider>
          <div className="flex items-center justify-center gap-1">
            {/* Hidden file input for template */}
            <input
              type="file"
              ref={templateInputRef}
              className="hidden"
              accept=".doc,.docx"
              onChange={handleTemplateChange}
            />

            {/* View generated doc */}
            {doc.generatedDocUrl && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href={doc.generatedDocUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-8 w-8 rounded-md hover:bg-muted"
                  >
                    <IconFileTypeDoc className="h-4 w-4 text-blue-600" />
                  </a>
                </TooltipTrigger>
                <TooltipContent>Xem tài liệu đã tạo</TooltipContent>
              </Tooltip>
            )}

            {/* Upload Template */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => templateInputRef.current?.click()}
                >
                  <IconUpload className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {doc.templateUrl ? 'Thay đổi Template' : 'Upload Template'}
              </TooltipContent>
            </Tooltip>

            {/* Generate Word */}
            {hasTemplate && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => onGenerate(doc.id)}
                    disabled={isGenerating}
                  >
                    {isGenerating ? (
                      <IconLoader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <IconFileText className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {doc.generatedDocUrl ? 'Tạo lại Word' : 'Tạo Word từ mẫu'}
                </TooltipContent>
              </Tooltip>
            )}

            {/* Delete */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:text-destructive"
                  onClick={() => onDelete(doc.id)}
                  disabled={isDeleting}
                >
                  {isDeleting ? (
                    <IconLoader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <IconTrash className="h-4 w-4" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>Xóa dòng</TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </TableCell>
    </TableRow>
  )
}
