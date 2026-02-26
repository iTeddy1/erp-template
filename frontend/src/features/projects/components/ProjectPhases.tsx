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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { zodResolver } from '@hookform/resolvers/zod'
import { IconUpload } from '@tabler/icons-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { usePhaseDocsByProject } from '../api/phase-docs'
import {
  useCreateDocument,
  useDeleteDocument,
  useUpdateDocument,
} from '../api/project-documents'
import type {
  DocumentStatus,
  PhaseDoc,
  Project,
  ProjectDocument,
  ProjectPhase,
} from '../types'
import { DOCUMENT_STATUS_LABELS, DOCUMENT_STATUS_OPTIONS } from '../types'
import { PhaseDocFormDialog } from './PhaseDocForm'
import { PhaseDocList } from './PhaseDocList'

/**
 * Document Form Schema
 */
const documentFormSchema = z.object({
  phaseId: z.string().min(1, 'Vui lòng chọn giai đoạn'),
  name: z.string().min(1, 'Vui lòng nhập tên tài liệu'),
  filePath: z.string().min(1, 'Vui lòng nhập đường dẫn tài liệu'),
  fileUrl: z.url('Vui lòng nhập URL hợp lệ').optional().or(z.literal('')),
  description: z.string().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED'], {
    message: 'Vui lòng chọn trạng thái',
  }),
})

type DocumentFormValues = z.infer<typeof documentFormSchema>

/**
 * Document Status Badge
 */
const DocumentStatusBadge = ({ status }: { status: DocumentStatus }) => {
  const variants: Record<
    DocumentStatus,
    'default' | 'secondary' | 'destructive'
  > = {
    PENDING: 'secondary',
    APPROVED: 'default',
    REJECTED: 'destructive',
  }

  return (
    <Badge variant={variants[status]}>{DOCUMENT_STATUS_LABELS[status]}</Badge>
  )
}

/**
 * Document Form Dialog
 */
interface DocumentFormDialogProps {
  projectId: string
  phases: Project['phases']
  open: boolean
  onOpenChange: (open: boolean) => void
  document?: ProjectDocument | null
}

const DocumentFormDialog = ({
  projectId,
  phases = [],
  open,
  onOpenChange,
  document,
}: DocumentFormDialogProps) => {
  const isEdit = !!document

  const form = useForm<DocumentFormValues>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      phaseId: document?.phaseId || '',
      name: document?.name || '',
      filePath: document?.filePath || '',
      fileUrl: document?.fileUrl || '',
      description: document?.description || '',
      status: document?.status || 'PENDING',
    },
  })

  const { mutate: createDocument, isPending: isCreating } = useCreateDocument()
  const { mutate: updateDocument, isPending: isUpdating } = useUpdateDocument()

  const isPending = isCreating || isUpdating

  const onSubmit = (values: DocumentFormValues) => {
    if (isEdit && document) {
      updateDocument(
        { projectId, documentId: document.id, data: values },
        {
          onSuccess: () => {
            onOpenChange(false)
            form.reset()
          },
        },
      )
    } else {
      createDocument(
        { projectId, data: values },
        {
          onSuccess: () => {
            onOpenChange(false)
            form.reset()
          },
        },
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa tài liệu' : 'Thêm tài liệu mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Phase Selection */}
            <FormField
              control={form.control}
              name="phaseId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Giai đoạn *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending || isEdit}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn giai đoạn" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {phases?.map((phase) => (
                        <SelectItem key={phase.id} value={phase.id}>
                          {phase.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Document Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên tài liệu *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="VD: Bản vẽ thiết kế"
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Path */}
            <FormField
              control={form.control}
              name="filePath"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Đường dẫn tài liệu *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="/path/to/file.pdf"
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File URL */}
            <FormField
              control={form.control}
              name="fileUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL tài liệu (tùy chọn)</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="url"
                      placeholder="https://..."
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mô tả</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Mô tả tài liệu..."
                      disabled={isPending}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Trạng thái *</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn trạng thái" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {DOCUMENT_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Actions */}
            <div className="flex justify-end gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Hủy
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? 'Đang xử lý...' : isEdit ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

/**
 * Project Phases Component
 */
interface ProjectPhasesProps {
  phases: ProjectPhase[]
  projectId: string
}

export const ProjectPhases = ({ phases, projectId }: ProjectPhasesProps) => {
  // Phase Doc Dialog state
  const [isPhaseDocFormOpen, setIsPhaseDocFormOpen] = useState(false)
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('')

  // Legacy Document Dialog state (for old documents if needed)
  const [isDocumentFormOpen, setIsDocumentFormOpen] = useState(false)
  const [selectedDocument, setSelectedDocument] =
    useState<ProjectDocument | null>(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [documentToDelete, setDocumentToDelete] =
    useState<ProjectDocument | null>(null)

  // Fetch phase docs
  const { data: phaseDocsResponse } = usePhaseDocsByProject(projectId)
  const phaseDocs: PhaseDoc[] = phaseDocsResponse?.data || []

  const { mutate: deleteDocument, isPending: isDeleting } = useDeleteDocument()

  const handleAddPhaseDoc = (phaseId?: string) => {
    setSelectedPhaseId(phaseId || '')
    setIsPhaseDocFormOpen(true)
  }

  const handleDeleteConfirm = () => {
    if (documentToDelete) {
      deleteDocument(
        { projectId, documentId: documentToDelete.id },
        {
          onSuccess: () => {
            setDeleteDialogOpen(false)
            setDocumentToDelete(null)
          },
        },
      )
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* Action Bar */}
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">
            Dự án gồm {phases.length} giai đoạn
          </p>
          <Button onClick={() => handleAddPhaseDoc()}>
            <IconUpload className="mr-2 h-4 w-4" />
            Tải lên tài liệu
          </Button>
        </div>

        {/* Phases List */}
        {phases.map((phase) => {
          // Filter phase docs for this phase
          const phaseDocsForPhase = phaseDocs.filter(
            (doc) => doc.phaseId === phase.id,
          )

          return (
            <Card key={phase.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{phase.name}</CardTitle>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {phaseDocsForPhase.length} tài liệu
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleAddPhaseDoc(phase.id)}
                    >
                      <IconUpload className="mr-1 h-3 w-3" />
                      Tải lên
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <PhaseDocList
                  docs={phaseDocsForPhase}
                  projectId={projectId}
                  emptyMessage="Chưa có tài liệu nào trong giai đoạn này"
                />
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Phase Doc Form Dialog */}
      <PhaseDocFormDialog
        projectId={projectId}
        phases={phases}
        open={isPhaseDocFormOpen}
        onOpenChange={setIsPhaseDocFormOpen}
        defaultPhaseId={selectedPhaseId}
      />

      {/* Legacy Document Form Dialog (can be removed if not needed) */}
      <DocumentFormDialog
        projectId={projectId}
        phases={phases}
        open={isDocumentFormOpen}
        onOpenChange={setIsDocumentFormOpen}
        document={selectedDocument}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa tài liệu</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc chắn muốn xóa tài liệu{' '}
              <strong>{documentToDelete?.name}</strong>? Hành động này không thể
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
