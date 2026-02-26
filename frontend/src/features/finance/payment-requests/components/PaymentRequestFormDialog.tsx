import { AsyncSelect } from '@/components/common/AsyncSelect'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { getPartners } from '@/features/partners/api/get-partners'
import type { Partner } from '@/features/partners/types'
import { getProjects } from '@/features/projects/api/get-projects'
import type { Project } from '@/features/projects/types'
import { formatCurrency } from '@/lib/format-currency'
import { zodResolver } from '@hookform/resolvers/zod'
import { IconPaperclip, IconX } from '@tabler/icons-react'
import type { ChangeEvent } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { getInvoices } from '../../invoices/api/get-invoices'
import type {
  Invoice,
  PaymentMethod,
  PaymentRequest,
  PaymentRequestFile,
  PaymentRequestStatus,
} from '../../types'
import { useCreatePaymentRequest } from '../api/create-payment-request'
import {
  useAddPaymentRequestFiles,
  useDeletePaymentRequestFile,
} from '../api/file-operations'

const paymentRequestFormSchema = z.object({
  projectId: z.string().min(1, 'Vui lòng chọn dự án'),
  partnerId: z.string().min(1, 'Vui lòng chọn nhà cung cấp'),
  invoiceId: z.string().min(1, 'Vui lòng chọn hóa đơn'),
  amount: z.number().min(1, 'Số tiền phải lớn hơn 0'),
  status: z.enum([
    'DRAFT',
    'SUBMITTED',
    'MANAGER_APPROVED',
    'ACCOUNTANT_APPROVED',
    'DIRECTOR_APPROVED',
    'REJECTED',
    'PAID',
  ]),
  content: z.string().min(1, 'Vui lòng nhập nội dung'),
  paymentMethod: z.enum(['TRANSFER', 'CASH']).optional(),
})

type PaymentRequestFormValues = z.infer<typeof paymentRequestFormSchema>

interface PaymentRequestFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  paymentRequest?: PaymentRequest | null
}

const defaultValues: PaymentRequestFormValues = {
  projectId: '',
  partnerId: '',
  invoiceId: '',
  amount: 0,
  content: '',
  status: 'DRAFT' as PaymentRequestStatus,
  paymentMethod: 'TRANSFER' as PaymentMethod,
}

export const PaymentRequestFormDialog = ({
  open,
  onOpenChange,
  paymentRequest,
}: PaymentRequestFormDialogProps) => {
  const isEdit = !!paymentRequest
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [existingFiles, setExistingFiles] = useState<PaymentRequestFile[]>([])
  const [filesToDelete, setFilesToDelete] = useState<string[]>([])

  const form = useForm<PaymentRequestFormValues>({
    resolver: zodResolver(paymentRequestFormSchema),
    defaultValues,
  })

  const selectedProjectId = form.watch('projectId')

  const { mutate: createPaymentRequest, isPending: isCreating } =
    useCreatePaymentRequest()
  const { mutate: addFiles, isPending: isAddingFiles } =
    useAddPaymentRequestFiles()
  const { mutate: deleteFile, isPending: isDeletingFile } =
    useDeletePaymentRequestFile()

  // Fetcher functions for AsyncSelect
  const fetchProjects = useCallback(async ({ search }: { search: string }) => {
    const response = await getProjects({ search, limit: 20 })
    return response.data
  }, [])

  const fetchSuppliers = useCallback(async ({ search }: { search: string }) => {
    const response = await getPartners({ search, type: 'SUPPLIER', limit: 20 })
    return response.data
  }, [])

  const fetchInvoices = useCallback(
    async ({ search }: { search: string }) => {
      if (!selectedProjectId) return []
      const response = await getInvoices({
        search,
        projectId: selectedProjectId,
        direction: 'OUT',
        limit: 20,
      })
      // Filter out paid invoices
      return response.data.filter((inv) => inv.status !== 'PAID')
    },
    [selectedProjectId],
  )

  const isPending = isCreating || isAddingFiles || isDeletingFile

  // Update form values when paymentRequest changes
  useEffect(() => {
    if (paymentRequest && open) {
      form.reset({
        projectId: paymentRequest.projectId,
        partnerId: paymentRequest.partnerId,
        invoiceId: paymentRequest.invoiceId,
        amount: paymentRequest.amount,
        content: paymentRequest.content,
        status: paymentRequest.status,
        paymentMethod: paymentRequest.paymentMethod || 'TRANSFER',
      })
      // Set existing files
      setExistingFiles(paymentRequest.files || [])
      setFilesToDelete([])
    } else if (!open) {
      form.reset(defaultValues)
      setSelectedFiles([])
      setExistingFiles([])
      setFilesToDelete([])
    }
  }, [paymentRequest, open, form])

  // Reset invoice when project changes
  useEffect(() => {
    if (selectedProjectId && !paymentRequest) {
      form.setValue('invoiceId', '')
    }
  }, [selectedProjectId, form, paymentRequest])

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      const newFiles = Array.from(files)
      setSelectedFiles((prev) => [...prev, ...newFiles])
    }
    // Reset input to allow selecting same file again
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleRemoveFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const handleRemoveExistingFile = (fileId: string) => {
    setFilesToDelete((prev) => [...prev, fileId])
    setExistingFiles((prev) => prev.filter((f) => f.id !== fileId))
  }

  const onSubmit = async (values: PaymentRequestFormValues) => {
    if (isEdit && paymentRequest) {
      // Handle edit mode: delete removed files, then add new files
      const deletePromises = filesToDelete.map(
        (fileId) =>
          new Promise<void>((resolve, reject) => {
            deleteFile(
              { paymentRequestId: paymentRequest.id, fileId },
              { onSuccess: () => resolve(), onError: reject },
            )
          }),
      )

      try {
        // Delete files marked for removal
        await Promise.all(deletePromises)

        // Add new files if any
        if (selectedFiles.length > 0) {
          addFiles(
            { id: paymentRequest.id, files: selectedFiles },
            {
              onSuccess: () => {
                onOpenChange(false)
                form.reset(defaultValues)
                setSelectedFiles([])
                setExistingFiles([])
                setFilesToDelete([])
              },
            },
          )
        } else {
          onOpenChange(false)
          form.reset(defaultValues)
          setSelectedFiles([])
          setExistingFiles([])
          setFilesToDelete([])
        }
      } catch (error) {
        console.error('Error updating files:', error)
      }
    } else {
      // Create mode
      createPaymentRequest(
        {
          ...values,
          files: selectedFiles.length > 0 ? selectedFiles : undefined,
        },
        {
          onSuccess: () => {
            onOpenChange(false)
            form.reset(defaultValues)
            setSelectedFiles([])
          },
        },
      )
    }
  }

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEdit
              ? 'Chỉnh sửa yêu cầu thanh toán'
              : 'Tạo yêu cầu thanh toán mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              {/* Project */}
              <FormField
                control={form.control}
                name="projectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dự án *</FormLabel>
                    <FormControl>
                      <AsyncSelect<Project>
                        value={field.value}
                        onChange={field.onChange}
                        fetcher={fetchProjects}
                        labelKey="name"
                        valueKey="id"
                        queryKey="projects-select"
                        placeholder="Chọn dự án"
                        searchPlaceholder="Tìm kiếm dự án..."
                        emptyText="Không tìm thấy dự án."
                        disabled={isPending}
                        selectedItem={
                          paymentRequest?.project as Project | undefined
                        }
                        renderOption={(project) => (
                          <span>
                            {project.code} - {project.name}
                          </span>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Invoice */}
              <FormField
                control={form.control}
                name="invoiceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Thanh toán cho hóa đơn nào? *</FormLabel>
                    <FormControl>
                      <AsyncSelect<Invoice>
                        value={field.value}
                        onChange={field.onChange}
                        fetcher={fetchInvoices}
                        labelKey="invoiceNumber"
                        valueKey="id"
                        queryKey={`invoices-select-${selectedProjectId}`}
                        placeholder={
                          !selectedProjectId
                            ? 'Vui lòng chọn dự án trước'
                            : 'Chọn hóa đơn'
                        }
                        searchPlaceholder="Tìm kiếm hóa đơn..."
                        emptyText="Không tìm thấy hóa đơn."
                        disabled={isPending || !selectedProjectId}
                        selectedItem={
                          paymentRequest?.invoice as Invoice | undefined
                        }
                        renderOption={(invoice) => (
                          <div className="flex flex-col">
                            <span>{invoice.invoiceNumber}</span>
                            <span className="text-xs text-muted-foreground">
                              {formatCurrency(invoice.totalAmount)}
                            </span>
                          </div>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Partner (Suppliers only) */}
              <FormField
                control={form.control}
                name="partnerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nhà cung cấp *</FormLabel>
                    <FormControl>
                      <AsyncSelect<Partner>
                        value={field.value}
                        onChange={field.onChange}
                        fetcher={fetchSuppliers}
                        labelKey="name"
                        valueKey="id"
                        queryKey="suppliers-select"
                        placeholder="Chọn nhà cung cấp"
                        searchPlaceholder="Tìm kiếm nhà cung cấp..."
                        emptyText="Không tìm thấy nhà cung cấp."
                        disabled={isPending}
                        selectedItem={
                          paymentRequest?.partner as Partner | undefined
                        }
                        renderOption={(partner) => (
                          <div className="flex flex-col">
                            <span>{partner.name}</span>
                            {partner.taxCode && (
                              <span className="text-xs text-muted-foreground">
                                MST: {partner.taxCode}
                              </span>
                            )}
                          </div>
                        )}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              defaultValue={form.getValues('status')}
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
                      <SelectItem value="DRAFT">Nháp</SelectItem>
                      <SelectItem value="SUBMITTED">Chờ duyệt</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Payment Method */}
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phương thức thanh toán</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    disabled={isPending}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn phương thức" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="TRANSFER">Chuyển khoản</SelectItem>
                      <SelectItem value="CASH">Tiền mặt</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Amount */}
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Số tiền (VNĐ) *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      onChange={(e) => field.onChange(+e.target.value)}
                      placeholder="0"
                      disabled={isPending}
                      min={0}
                      step={1000}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Content */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nội dung *</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder="Nhập nội dung yêu cầu thanh toán"
                      disabled={isPending}
                      rows={4}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Upload */}
            <div className="space-y-2">
              <FormLabel>File đính kèm *</FormLabel>
              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileSelect}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  disabled={isPending}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                >
                  <IconPaperclip className="mr-2 h-4 w-4" />
                  Chọn file
                </Button>
                <span className="text-sm text-muted-foreground">
                  PDF, Word, Excel, Image (có thể chọn nhiều file)
                </span>
              </div>

              {/* Existing Files List (Edit mode) */}
              {existingFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    File hiện có:
                  </p>
                  {existingFiles.map((file) => (
                    <div
                      key={file.id}
                      className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 p-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <IconPaperclip className="h-4 w-4 flex-shrink-0 text-blue-600" />
                        <span className="text-sm truncate">
                          {file.fileName}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveExistingFile(file.id)}
                        disabled={isPending}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <IconX className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Selected Files List (New files to add) */}
              {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-2">
                  {isEdit && (
                    <p className="text-sm font-medium text-muted-foreground">
                      File mới thêm:
                    </p>
                  )}
                  {selectedFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center justify-between rounded-md border border-green-200 bg-green-50 p-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <IconPaperclip className="h-4 w-4 flex-shrink-0 text-green-600" />
                        <span className="text-sm truncate">{file.name}</span>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                          ({formatFileSize(file.size)})
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveFile(index)}
                        disabled={isPending}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <IconX className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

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
                {isPending
                  ? 'Đang xử lý...'
                  : isEdit
                    ? 'Cập nhật'
                    : 'Tạo yêu cầu'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
