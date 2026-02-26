import { Button } from '@/components/ui/button'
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
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  IconFile,
  IconFileTypeDoc,
  IconFileTypePdf,
  IconPhoto,
  IconUpload,
  IconX,
} from '@tabler/icons-react'
import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useCreatePhaseDoc } from '../api/phase-docs'
import type { PhaseDocFileType, ProjectPhase } from '../types'

const ACCEPTED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx',
  ],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
}

const MAX_FILE_SIZE = 10 * 1024 * 1024 // 10MB

const phaseDocFormSchema = z.object({
  name: z.string().min(1, 'Vui lòng nhập tên tài liệu'),
  description: z.string(),
  status: z.string(),
})

type PhaseDocFormValues = z.infer<typeof phaseDocFormSchema>

export const getFileTypeIcon = (
  fileType: PhaseDocFileType | string,
  className?: string,
) => {
  switch (fileType) {
    case 'PDF':
      return <IconFileTypePdf className={cn('text-red-500', className)} />
    case 'WORD':
      return <IconFileTypeDoc className={cn('text-blue-500', className)} />
    case 'IMAGE':
      return <IconPhoto className={cn('text-green-500', className)} />
    default:
      return <IconFile className={cn('text-gray-500', className)} />
  }
}

const getFileTypeFromMime = (mimeType: string): PhaseDocFileType => {
  if (mimeType.includes('pdf')) return 'PDF'
  if (mimeType.includes('image')) return 'IMAGE'
  if (mimeType.includes('word') || mimeType.includes('document')) return 'WORD'
  return 'OTHER'
}

interface PhaseDocFormDialogProps {
  projectId: string
  phases: ProjectPhase[]
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultPhaseId?: string
}

export const PhaseDocFormDialog = ({
  projectId,
  phases,
  open,
  onOpenChange,
  defaultPhaseId,
}: PhaseDocFormDialogProps) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>(
    defaultPhaseId || '',
  )
  const [fileError, setFileError] = useState<string | null>(null)

  const form = useForm<PhaseDocFormValues>({
    resolver: zodResolver(phaseDocFormSchema),
    defaultValues: {
      name: '',
      description: '',
      status: 'PENDING',
    },
  })

  const { mutate: createPhaseDoc, isPending } = useCreatePhaseDoc()

  const onDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: any[]) => {
      setFileError(null)

      if (rejectedFiles.length > 0) {
        const error = rejectedFiles[0].errors[0]
        if (error.code === 'file-too-large') {
          setFileError('File quá lớn. Giới hạn 10MB.')
        } else if (error.code === 'file-invalid-type') {
          setFileError(
            'Định dạng file không hỗ trợ. Chỉ chấp nhận PDF, Word, PNG, JPG.',
          )
        } else {
          setFileError(error.message)
        }
        return
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        setSelectedFile(file)

        // Auto-fill name from filename if empty
        const currentName = form.getValues('name')
        if (!currentName) {
          const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '')
          form.setValue('name', nameWithoutExt)
        }
      }
    },
    [form],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED_FILE_TYPES,
    maxSize: MAX_FILE_SIZE,
    multiple: false,
  })

  const handleRemoveFile = () => {
    setSelectedFile(null)
    setFileError(null)
  }

  const onSubmit = (values: PhaseDocFormValues) => {
    if (!selectedFile) {
      setFileError('Vui lòng chọn file tải lên')
      return
    }

    if (!selectedPhaseId) {
      return
    }

    // Build FormData
    const formData = new FormData()
    formData.append('file', selectedFile)
    formData.append('name', values.name)
    if (values.description) {
      formData.append('description', values.description)
    }
    formData.append('status', values.status)

    createPhaseDoc(
      {
        projectId,
        phaseId: selectedPhaseId,
        formData,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          form.reset()
          setSelectedFile(null)
          setSelectedPhaseId('')
          setFileError(null)
        },
      },
    )
  }

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      form.reset()
      setSelectedFile(null)
      setSelectedPhaseId(defaultPhaseId || '')
      setFileError(null)
    }
    onOpenChange(newOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Tải lên tài liệu mới</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Phase Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Giai đoạn *</Label>
              <Select
                value={selectedPhaseId}
                onValueChange={setSelectedPhaseId}
                disabled={isPending}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Chọn giai đoạn" />
                </SelectTrigger>
                <SelectContent>
                  {phases?.map((phase) => (
                    <SelectItem key={phase.id} value={phase.id}>
                      {phase.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {!selectedPhaseId && (
                <p className="text-sm text-destructive">
                  Vui lòng chọn giai đoạn
                </p>
              )}
            </div>

            {/* File Upload Dropzone */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Tải lên file *</Label>

              {selectedFile ? (
                // Selected file preview
                <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
                  {getFileTypeIcon(
                    getFileTypeFromMime(selectedFile.type),
                    'h-8 w-8',
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={handleRemoveFile}
                    disabled={isPending}
                  >
                    <IconX className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                // Dropzone
                <div
                  {...getRootProps()}
                  className={cn(
                    'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
                    isDragActive
                      ? 'border-primary bg-primary/5'
                      : 'border-muted-foreground/25 hover:border-primary/50',
                    fileError && 'border-destructive',
                  )}
                >
                  <input {...getInputProps()} />
                  <IconUpload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
                  {isDragActive ? (
                    <p className="text-primary">Thả file vào đây...</p>
                  ) : (
                    <>
                      <p className="text-muted-foreground">
                        Kéo thả file hoặc{' '}
                        <span className="text-primary">nhấn để chọn</span>
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        PDF, Word, PNG, JPG (tối đa 10MB)
                      </p>
                    </>
                  )}
                </div>
              )}

              {fileError && (
                <p className="text-sm text-destructive">{fileError}</p>
              )}
            </div>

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
                  <FormLabel>Trạng thái</FormLabel>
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
                      <SelectItem value="PENDING">Chờ duyệt</SelectItem>
                      <SelectItem value="APPROVED">Đã duyệt</SelectItem>
                      <SelectItem value="REJECTED">Từ chối</SelectItem>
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
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={isPending || !selectedFile || !selectedPhaseId}
              >
                {isPending ? 'Đang tải lên...' : 'Tải lên'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
