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
import {
  useCreatePartnerAccount,
  useUpdatePartnerAccount,
} from '../api/partner-accounts'
import type {
  AccountType,
  CreatePartnerAccountInput,
  PartnerAccount,
} from '../types'
import { ACCOUNT_TYPE_OPTIONS } from '../types'

const accountSchema = z.object({
  accountNumber: z
    .string()
    .min(1, 'Số tài khoản không được để trống')
    .regex(/^[0-9]+$/, 'Số tài khoản chỉ được chứa số'),
  accountName: z.string().min(1, 'Tên tài khoản không được để trống'),
  bankName: z.string().min(1, 'Tên ngân hàng không được để trống'),
  accountType: z.enum(['BANK', 'TREASURY'], {
    message: 'Vui lòng chọn loại tài khoản',
  }),
})

type AccountFormData = z.infer<typeof accountSchema>

interface AccountFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  partnerId: string
  account?: PartnerAccount | null
}

export function AccountFormDialog({
  open,
  onOpenChange,
  partnerId,
  account,
}: AccountFormDialogProps) {
  const isEditing = !!account

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      accountNumber: '',
      accountName: '',
      bankName: '',
      accountType: 'BANK',
    },
  })

  const type = watch('accountType')

  // Reset form when dialog opens/closes or account changes
  useEffect(() => {
    if (open && account) {
      reset({
        accountNumber: account.accountNumber,
        accountName: account.accountName,
        bankName: account.bankName,
        accountType: account.accountType,
      })
    } else if (open && !account) {
      reset({
        accountNumber: '',
        accountName: '',
        bankName: '',
        accountType: 'BANK',
      })
    }
  }, [open, account, reset])

  const { mutate: createAccount, isPending: isCreating } =
    useCreatePartnerAccount()
  const { mutate: updateAccount, isPending: isUpdating } =
    useUpdatePartnerAccount()

  const isPending = isCreating || isUpdating

  const onSubmit = (data: AccountFormData) => {
    const input: CreatePartnerAccountInput = {
      accountNumber: data.accountNumber,
      accountName: data.accountName,
      bankName: data.bankName,
      accountType: data.accountType as AccountType,
    }

    if (isEditing) {
      updateAccount(
        { partnerId, accountId: account.id, data: input },
        {
          onSuccess: () => {
            reset()
            onOpenChange(false)
          },
        },
      )
    } else {
      createAccount(
        { partnerId, data: input },
        {
          onSuccess: () => {
            reset()
            onOpenChange(false)
          },
        },
      )
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Cập nhật thông tin tài khoản ngân hàng'
              : 'Nhập thông tin tài khoản ngân hàng'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Account Number Field */}
          <div className="space-y-2">
            <Label htmlFor="accountNumber">
              Số tài khoản <span className="text-red-500">*</span>
            </Label>
            <Input
              id="accountNumber"
              placeholder="0123456789"
              disabled={isPending}
              {...register('accountNumber')}
            />
            {errors.accountNumber && (
              <p className="text-sm text-red-500">
                {errors.accountNumber.message}
              </p>
            )}
          </div>

          {/* Account Name Field */}
          <div className="space-y-2">
            <Label htmlFor="accountName">
              Tên tài khoản <span className="text-red-500">*</span>
            </Label>
            <Input
              id="accountName"
              placeholder="CÔNG TY TNHH ABC"
              disabled={isPending}
              {...register('accountName')}
            />
            {errors.accountName && (
              <p className="text-sm text-red-500">
                {errors.accountName.message}
              </p>
            )}
          </div>

          {/* Bank Name Field */}
          <div className="space-y-2">
            <Label htmlFor="bankName">
              Ngân hàng <span className="text-red-500">*</span>
            </Label>
            <Input
              id="bankName"
              placeholder="Vietcombank - Chi nhánh TP.HCM"
              disabled={isPending}
              {...register('bankName')}
            />
            {errors.bankName && (
              <p className="text-sm text-red-500">{errors.bankName.message}</p>
            )}
          </div>

          {/* Type Field */}
          <div className="space-y-2">
            <Label htmlFor="type">
              Loại tài khoản <span className="text-red-500">*</span>
            </Label>
            <Select
              value={type}
              onValueChange={(value) =>
                setValue('accountType', value as AccountType)
              }
              disabled={isPending}
            >
              <SelectTrigger>
                <SelectValue placeholder="Chọn loại tài khoản" />
              </SelectTrigger>
              <SelectContent>
                {ACCOUNT_TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.accountType && (
              <p className="text-sm text-red-500">
                {errors.accountType.message}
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
                  {isEditing ? 'Đang cập nhật...' : 'Đang thêm...'}
                </>
              ) : isEditing ? (
                'Cập nhật'
              ) : (
                'Thêm tài khoản'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
