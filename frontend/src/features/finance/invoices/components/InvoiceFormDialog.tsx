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
import { getPartners } from '@/features/partners/api/get-partners'
import type { Partner } from '@/features/partners/types'
import { getProjects } from '@/features/projects/api/get-projects'
import type { Project } from '@/features/projects/types'
import { formatCurrency } from '@/lib/format-currency'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback, useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { z } from 'zod'
import type {
  Invoice,
  InvoiceDirection,
  InvoiceStatus,
  VatRate,
} from '../../types'
import { VAT_RATE_OPTIONS, calculateVatPreview } from '../../types'
import { useCreateInvoice } from '../api/create-invoice'
import { useUpdateInvoice } from '../api/update-invoice'

/**
 * Form Validation Schema
 */
const invoiceFormSchema = z.object({
  direction: z.enum(['IN', 'OUT'], { message: 'Vui lòng chọn loại hóa đơn' }),
  projectId: z.string().min(1, 'Vui lòng chọn dự án'),
  partnerId: z.string().min(1, 'Vui lòng chọn nhà cung cấp/chủ đầu tư'),
  invoiceNumber: z.string().min(1, 'Vui lòng nhập số hóa đơn'),
  issueDate: z.string().min(1, 'Vui lòng chọn ngày phát hành'),
  amount: z.number().min(0, 'Giá trị phải lớn hơn hoặc bằng 0'),
  vatRate: z.custom<VatRate>(
    (value) => {
      return [0, 5, 8, 10].includes(Number(value))
    },
    { message: 'Vui lòng chọn VAT' },
  ),
  status: z.enum(['DRAFT', 'PENDING', 'PAID', 'CANCELLED'], {
    message: 'Vui lòng chọn trạng thái',
  }),
  attachment: z
    .instanceof(File)
    .optional()
    .refine(
      (file) => {
        if (!file) return true
        // Max 10MB
        return file.size <= 10 * 1024 * 1024
      },
      { message: 'Kích thước file không được vượt quá 10MB' },
    )
    .refine(
      (file) => {
        if (!file) return true
        // Accept PDF, XML, DOC, DOCX, images
        const allowedTypes = [
          'application/pdf',
          'application/xml',
          'text/xml',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'image/jpeg',
          'image/png',
        ]
        return allowedTypes.includes(file.type)
      },
      { message: 'Chỉ chấp nhận file PDF, XML, DOC, DOCX hoặc ảnh (JPG, PNG)' },
    ),
})

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>

interface InvoiceFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  invoice?: Invoice | null
}

const defaultValues: InvoiceFormValues = {
  direction: 'IN' as InvoiceDirection,
  projectId: '',
  partnerId: '',
  invoiceNumber: '',
  issueDate: '',
  amount: 0,
  vatRate: 10 as VatRate,
  status: 'DRAFT' as InvoiceStatus,
  attachment: undefined,
}

export const InvoiceFormDialog = ({
  open,
  onOpenChange,
  invoice,
}: InvoiceFormDialogProps) => {
  const isEdit = !!invoice

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues,
  })

  const { mutate: createInvoice, isPending: isCreating } = useCreateInvoice()
  const { mutate: updateInvoice, isPending: isUpdating } = useUpdateInvoice()

  const fetchProjects = useCallback(async ({ search }: { search: string }) => {
    const response = await getProjects({ search, limit: 20 })
    return response.data
  }, [])

  const fetchPartners = useCallback(async ({ search }: { search: string }) => {
    const response = await getPartners({ search, limit: 20, type: 'SUPPLIER' })
    return response.data
  }, [])

  const isPending = isCreating || isUpdating

  // Watch amount and vatRate for preview calculation
  const watchedAmount = useWatch({ control: form.control, name: 'amount' })
  const watchedVatRate = useWatch({ control: form.control, name: 'vatRate' })

  // Calculate preview values
  const previewValues = useMemo(() => {
    return calculateVatPreview(
      watchedAmount || 0,
      (watchedVatRate || 0) as VatRate,
    )
  }, [watchedAmount, watchedVatRate])

  // Update form values when invoice changes
  useEffect(() => {
    if (isEdit && invoice) {
      form.reset({
        direction: invoice.direction,
        projectId: invoice.projectId,
        partnerId: invoice.partnerId,
        invoiceNumber: invoice.invoiceNumber,
        issueDate: invoice.issueDate.split('T')[0], // Convert to YYYY-MM-DD
        amount: invoice.amount,
        vatRate: invoice.vatRate as VatRate,
        status: invoice.status,
        attachment: undefined,
      })
    } else {
      form.reset(defaultValues)
    }
  }, [isEdit, invoice, form])

  const onSubmit = (values: InvoiceFormValues) => {
    if (isEdit && invoice) {
      updateInvoice(
        { id: invoice.id, data: values },
        {
          onSuccess: () => {
            onOpenChange(false)
            form.reset()
          },
        },
      )
    } else {
      createInvoice(values, {
        onSuccess: () => {
          onOpenChange(false)
          form.reset()
        },
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="overflow-y-auto">
        <DialogHeader className="inline-flex">
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa hóa đơn' : 'Thêm hóa đơn mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2">
              {/* Invoice Direction (Type) */}
              <FormField
                control={form.control}
                name="direction"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loại hóa đơn *</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isPending}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Chọn loại" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="IN">Đầu vào (Chi phí)</SelectItem>
                        <SelectItem value="OUT">Đầu ra (Doanh thu)</SelectItem>
                      </SelectContent>
                    </Select>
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
                        <SelectItem value="DRAFT">Nháp</SelectItem>
                        <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
                        <SelectItem value="PAID">Đã thanh toán</SelectItem>
                        <SelectItem value="CANCELLED">Đã hủy</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex flex-col gap-4">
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
                        queryKey="projects-select-invoice"
                        placeholder="Chọn dự án"
                        searchPlaceholder="Tìm kiếm dự án..."
                        emptyText="Không tìm thấy dự án."
                        disabled={isPending}
                        selectedItem={invoice?.project as Project | undefined}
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

              {/* Partner */}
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
                        fetcher={fetchPartners}
                        labelKey="name"
                        valueKey="id"
                        queryKey="partners-select-invoice"
                        placeholder="Chọn đối tác"
                        searchPlaceholder="Tìm kiếm đối tác..."
                        emptyText="Không tìm thấy đối tác."
                        disabled={isPending}
                        selectedItem={invoice?.partner as Partner | undefined}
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

            <div className="grid grid-cols-2 gap-4">
              {/* Invoice Number */}
              <FormField
                control={form.control}
                name="invoiceNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Số hóa đơn *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="VD: 0001234"
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Issue Date */}
              <FormField
                control={form.control}
                name="issueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngày phát hành *</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Financial Section */}
            <div className="space-y-4 rounded-lg border p-4">
              <h4 className="text-sm font-medium">Thông tin tài chính</h4>

              <div className="grid grid-cols-2 gap-4">
                {/* Amount */}
                <FormField
                  control={form.control}
                  name="amount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tiền trước thuế (VNĐ) *</FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          type="number"
                          placeholder="0"
                          onChange={(e) => field.onChange(+e.target.value)}
                          disabled={isPending}
                          min={0}
                          step={1000}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* VAT Rate */}
                <FormField
                  control={form.control}
                  name="vatRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Thuế VAT *</FormLabel>
                      <Select
                        onValueChange={(val) => field.onChange(Number(val))}
                        defaultValue={String(field.value)}
                        disabled={isPending}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn VAT" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {VAT_RATE_OPTIONS.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={String(option.value)}
                            >
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Preview Totals */}
              <div className="bg-muted/50 grid grid-cols-2 gap-4 rounded-md p-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Tiền thuế VAT:</span>
                  <span className="ml-2 font-medium">
                    {formatCurrency(previewValues.vatAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Tổng cộng:</span>
                  <span className="ml-2 font-bold text-primary">
                    {formatCurrency(previewValues.totalAmount)}
                  </span>
                </div>
              </div>
            </div>

            {/* Attachment File */}
            <FormField
              control={form.control}
              name="attachment"
              render={({ field: { value: _value, onChange, ...field } }) => (
                <FormItem>
                  <FormLabel>File đính kèm</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="file"
                      accept=".pdf,.xml,application/pdf,application/xml,text/xml,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                      disabled={isPending}
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        onChange(file)
                      }}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Tải lên file hóa đơn (PDF, XML, DOC, DOCX, JPG, PNG). Tối đa
                    10MB.
                  </p>
                  {isEdit && invoice?.attachmentUrl && (
                    <p className="text-xs text-muted-foreground">
                      File hiện tại:{' '}
                      <a
                        href={invoice.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {invoice.attachmentUrl.split('/').pop()}
                      </a>
                    </p>
                  )}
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
