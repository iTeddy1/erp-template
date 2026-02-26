import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import { useCreatePartner } from '../api/create-partner'
import { useUpdatePartner } from '../api/update-partner'
import type { CreatePartnerInput, Partner, PartnerType } from '../types'
import { PARTNER_TYPE_OPTIONS } from '../types'

const partnerSchema = z.object({
  name: z.string().min(1, 'Tên nhà cung cấp/chủ đầu tư không được để trống'),
  taxCode: z
    .string()
    .min(10, 'Mã số thuế phải có ít nhất 10 ký tự')
    .max(14, 'Mã số thuế không được quá 14 ký tự')
    .regex(/^[0-9-]+$/, 'Mã số thuế chỉ được chứa số và dấu gạch ngang'),
  address: z.string().min(1, 'Địa chỉ không được để trống'),
  type: z.enum(['SUPPLIER', 'INVESTOR', 'CONTRACTOR'], {
    message: 'Vui lòng chọn loại nhà cung cấp/chủ đầu tư/nhà thầu',
  }),
  representativeName: z.string().optional(),
  representativePosition: z.string().optional(),
})

type PartnerFormData = z.infer<typeof partnerSchema>

interface PartnerFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  partner?: Partner | null
}

const defaultValues: PartnerFormData = {
  name: '',
  taxCode: '',
  address: '',
  type: 'SUPPLIER',
  representativeName: '',
  representativePosition: '',
}

export function PartnerFormDialog({
  open,
  onOpenChange,
  partner,
}: PartnerFormDialogProps) {
  const isEditing = !!partner

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PartnerFormData>({
    resolver: zodResolver(partnerSchema),
    defaultValues,
  })

  const type = watch('type')

  // Reset form when dialog opens/closes or partner changes
  useEffect(() => {
    if (open && partner) {
      reset({
        name: partner.name,
        taxCode: partner.taxCode,
        address: partner.address,
        type: partner.type,
        representativeName: partner.representativeName || '',
        representativePosition: partner.representativePosition || '',
      })
    } else if (open && !partner) {
      reset(defaultValues)
    }
  }, [open, partner, reset])

  const { mutate: createPartner, isPending: isCreating } = useCreatePartner()
  const { mutate: updatePartner, isPending: isUpdating } = useUpdatePartner()

  const isPending = isCreating || isUpdating

  const onSubmit = (data: PartnerFormData) => {
    const input: CreatePartnerInput = {
      name: data.name,
      taxCode: data.taxCode,
      address: data.address,
      type: data.type as PartnerType,
      representativeName: data.representativeName,
      representativePosition: data.representativePosition,
    }

    if (isEditing) {
      updatePartner(
        { id: partner.id, data: input },
        {
          onSuccess: () => {
            reset()
            onOpenChange(false)
          },
        },
      )
    } else {
      createPartner(input, {
        onSuccess: () => {
          reset()
          onOpenChange(false)
        },
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing
              ? 'Chỉnh sửa nhà cung cấp/chủ đầu tư'
              : 'Tạo nhà cung cấp/chủ đầu tư mới'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Cập nhật thông tin nhà cung cấp/chủ đầu tư'
              : 'Nhập thông tin để tạo nhà cung cấp/chủ đầu tư mới'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name Field */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Tên nhà cung cấp/chủ đầu tư{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Công ty TNHH ABC"
              disabled={isPending}
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name.message}</p>
            )}
          </div>

          {/* Tax Code Field */}
          <div className="space-y-2">
            <Label htmlFor="taxCode">
              Mã số thuế <span className="text-red-500">*</span>
            </Label>
            <Input
              id="taxCode"
              placeholder="0123456789"
              disabled={isPending}
              {...register('taxCode')}
            />
            {errors.taxCode && (
              <p className="text-sm text-red-500">{errors.taxCode.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Mã số thuế 10-14 ký tự, chỉ chứa số và dấu gạch ngang
            </p>
          </div>

          {/* Type Field */}
          <div className="space-y-2">
            <Label htmlFor="type">
              Loại nhà cung cấp/chủ đầu tư{' '}
              <span className="text-red-500">*</span>
            </Label>
            <Select
              value={type}
              onValueChange={(value) => setValue('type', value as PartnerType)}
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn loại nhà cung cấp/chủ đầu tư" />
              </SelectTrigger>
              <SelectContent>
                {PARTNER_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.type && (
              <p className="text-sm text-red-500">{errors.type.message}</p>
            )}
          </div>

          {/* Address Field */}
          <div className="space-y-2">
            <Label htmlFor="address">
              Địa chỉ <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="address"
              placeholder="123 Đường ABC, Phường XYZ, Quận 1, TP. HCM"
              disabled={isPending}
              rows={3}
              {...register('address')}
            />
            {errors.address && (
              <p className="text-sm text-red-500">{errors.address.message}</p>
            )}
          </div>

          {/* Representative Name Field */}
          <div className="space-y-2">
            <Label htmlFor="representativeName">Người đại diện</Label>
            <Input
              id="representativeName"
              placeholder="Nguyễn Văn A"
              disabled={isPending}
              {...register('representativeName')}
            />
            {errors.representativeName && (
              <p className="text-sm text-red-500">
                {errors.representativeName.message}
              </p>
            )}
          </div>

          {/* Representative Position Field */}
          <div className="space-y-2">
            <Label htmlFor="representativePosition">Chức danh</Label>
            <Input
              id="representativePosition"
              placeholder="Giám đốc, Phó giám đốc..."
              disabled={isPending}
              {...register('representativePosition')}
            />
            {errors.representativePosition && (
              <p className="text-sm text-red-500">
                {errors.representativePosition.message}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Hủy
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {isEditing ? 'Đang cập nhật...' : 'Đang tạo...'}
                </>
              ) : isEditing ? (
                'Cập nhật'
              ) : (
                'Tạo nhà cung cấp/chủ đầu tư'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
