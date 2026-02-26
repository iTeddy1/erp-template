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
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useCreateProject } from '../api/create-project'
import { useUpdateProject } from '../api/update-project'
import type { Project } from '../types'
import { PROJECT_STATUS_OPTIONS } from '../types'

/**
 * Form Validation Schema
 */
const projectFormSchema = z
  .object({
    code: z.string().min(1, 'Vui lòng nhập mã dự án'),
    name: z.string().min(1, 'Vui lòng nhập tên dự án'),
    investorId: z.string().min(1, 'Vui lòng chọn nhà đầu tư'),
    contractorId: z.string().optional(),
    totalValue: z
      .number()
      .min(1, 'Vui lòng nhập tổng giá trị')
      .refine((val) => !isNaN(val) && val > 0, 'Giá trị phải lớn hơn 0'),
    startDate: z.string().min(1, 'Vui lòng chọn ngày bắt đầu'),
    endDate: z.string().min(1, 'Vui lòng chọn ngày kết thúc'),
    status: z.enum(['PREPARATION', 'CONSTRUCTION', 'COMPLETED', 'WARRANTY'], {
      message: 'Vui lòng chọn trạng thái',
    }),
  })
  .refine(
    (data) => {
      if (data.startDate && data.endDate) {
        return new Date(data.endDate) >= new Date(data.startDate)
      }
      return true
    },
    {
      message: 'Ngày kết thúc phải sau hoặc bằng ngày bắt đầu',
      path: ['endDate'],
    },
  )

type ProjectFormValues = z.infer<typeof projectFormSchema>

interface ProjectFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project | null
}

const defaultProjectFormValues: ProjectFormValues = {
  code: '',
  name: '',
  investorId: '',
  contractorId: '',
  totalValue: 0,
  startDate: '',
  endDate: '',
  status: 'PREPARATION',
}

export const ProjectFormDialog = ({
  open,
  onOpenChange,
  project,
}: ProjectFormDialogProps) => {
  const isEdit = !!project
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    defaultValues: defaultProjectFormValues,
  })

  // Fetcher function for AsyncSelect - fetches INVESTOR partners
  const fetchInvestors = async ({ search }: { search: string }) => {
    const response = await getPartners({ search, type: 'INVESTOR', limit: 20 })
    return response.data
  }

  // Fetcher function for AsyncSelect - fetches SUPPLIER partners (contractors)
  const fetchContractors = async ({ search }: { search: string }) => {
    const response = await getPartners({ search, type: 'SUPPLIER', limit: 20 })
    return response.data
  }

  const { mutate: createProject, isPending: isCreating } = useCreateProject()
  const { mutate: updateProject, isPending: isUpdating } = useUpdateProject()

  const isPending = isCreating || isUpdating

  // Update form values when project changes
  useEffect(() => {
    if (project && open) {
      form.reset({
        code: project.code,
        name: project.name,
        investorId: project.investorId || '',
        contractorId: project.contractorId || '',
        totalValue: project.totalValue,
        startDate: project.startDate.split('T')[0], // Convert to YYYY-MM-DD
        endDate: project.endDate.split('T')[0],
        status: project.status,
      })
    } else if (!open) {
      form.reset({ ...defaultProjectFormValues })
    }
  }, [project, open, form])

  const onSubmit = (values: ProjectFormValues) => {
    if (isEdit && project) {
      updateProject(
        { id: project.id, data: values },
        {
          onSuccess: () => {
            onOpenChange(false)
            form.reset()
          },
        },
      )
    } else {
      createProject(values, {
        onSuccess: () => {
          onOpenChange(false)
          form.reset()
        },
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="">
        <DialogHeader>
          <DialogTitle>
            {isEdit ? 'Chỉnh sửa dự án' : 'Thêm dự án mới'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Code */}
              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mã dự án *</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="VD: DA001"
                        disabled={isPending || isEdit}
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
                        {PROJECT_STATUS_OPTIONS.map((option) => (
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
            </div>

            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tên dự án *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Nhập tên dự án"
                      disabled={isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Investor Selection */}
            <FormField
              control={form.control}
              name="investorId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Chủ đầu tư</FormLabel>
                  <FormControl>
                    <AsyncSelect<Partner>
                      value={field.value}
                      onChange={field.onChange}
                      fetcher={fetchInvestors}
                      labelKey="name"
                      valueKey="id"
                      queryKey="investors-select"
                      placeholder="Chọn chủ đầu tư"
                      searchPlaceholder="Tìm kiếm chủ đầu tư..."
                      emptyText="Không tìm thấy chủ đầu tư."
                      disabled={isPending}
                      selectedItem={project?.investor as Partner | undefined}
                      renderOption={(investor) => (
                        <div className="flex flex-col">
                          <span>{investor.name}</span>
                          {investor.taxCode && (
                            <span className="text-xs text-muted-foreground">
                              MST: {investor.taxCode}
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

            {/* Contractor Selection */}
            <FormField
              control={form.control}
              name="contractorId"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Đơn vị thi công</FormLabel>
                  <FormControl>
                    <AsyncSelect<Partner>
                      value={field.value || ''}
                      onChange={field.onChange}
                      fetcher={fetchContractors}
                      labelKey="name"
                      valueKey="id"
                      queryKey="contractors-select"
                      placeholder="Chọn đơn vị thi công"
                      searchPlaceholder="Tìm kiếm đơn vị thi công..."
                      emptyText="Không tìm thấy đơn vị thi công."
                      disabled={isPending}
                      selectedItem={project?.contractor as Partner | undefined}
                      renderOption={(contractor) => (
                        <div className="flex flex-col">
                          <span>{contractor.name}</span>
                          {contractor.taxCode && (
                            <span className="text-xs text-muted-foreground">
                              MST: {contractor.taxCode}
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

            {/* Total Value */}
            <FormField
              control={form.control}
              name="totalValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tổng giá trị (VNĐ) *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      onChange={(e) => field.onChange(e.target.valueAsNumber)}
                      placeholder="VD: 1000000000"
                      disabled={isPending}
                      min={0}
                      step={1000000}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngày bắt đầu *</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* End Date */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Ngày kết thúc *</FormLabel>
                    <FormControl>
                      <Input {...field} type="date" disabled={isPending} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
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
                {isPending ? 'Đang xử lý...' : isEdit ? 'Cập nhật' : 'Tạo mới'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
