import { Building2, CreditCard, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate } from '@/lib/format-date'
import { usePartner } from '../api/get-partners'
import { useDeletePartnerAccount } from '../api/partner-accounts'
import type { PartnerAccount } from '../types'
import { ACCOUNT_TYPE_LABELS, PARTNER_TYPE_LABELS } from '../types'
import { AccountFormDialog } from './AccountFormDialog'

interface PartnerDetailDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  partnerId: string
}

export function PartnerDetailDialog({
  open,
  onOpenChange,
  partnerId,
}: PartnerDetailDialogProps) {
  const [accountDialogOpen, setAccountDialogOpen] = useState(false)
  const [editingAccount, setEditingAccount] = useState<PartnerAccount | null>(
    null,
  )

  const { data: partnerResponse, isLoading } = usePartner(partnerId, true)
  const { mutate: deleteAccount, isPending: isDeletingAccount } =
    useDeletePartnerAccount()

  const partner = partnerResponse?.data

  const handleEditAccount = (account: PartnerAccount) => {
    setEditingAccount(account)
    setAccountDialogOpen(true)
  }

  const handleDeleteAccount = (account: PartnerAccount) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa tài khoản ${account.accountNumber}?`,
      )
    ) {
      deleteAccount({ partnerId, accountId: account.id })
    }
  }

  const handleAddAccount = () => {
    setEditingAccount(null)
    setAccountDialogOpen(true)
  }

  if (!open) return null

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[700px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Chi tiết nhà cung cấp/chủ đầu tư
            </DialogTitle>
            <DialogDescription>
              Thông tin chi tiết và tài khoản ngân hàng
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-muted-foreground">Đang tải...</div>
            </div>
          ) : partner ? (
            <div className="space-y-6">
              {/* Partner Information */}
              <div className="space-y-4">
                <h3 className="font-semibold">
                  Thông tin nhà cung cấp/chủ đầu tư
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Tên nhà cung cấp/chủ đầu tư
                    </p>
                    <p className="font-medium">{partner.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Mã số thuế</p>
                    <p className="font-medium">{partner.taxCode}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Loại</p>
                    <p className="font-medium">
                      {PARTNER_TYPE_LABELS[partner.type]}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Ngày tạo</p>
                    <p className="font-medium">
                      {formatDate(partner.createdAt)}
                    </p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-muted-foreground">Địa chỉ</p>
                    <p className="font-medium">{partner.address}</p>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Bank Accounts */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Tài khoản ngân hàng ({partner.accounts?.length || 0})
                  </h3>
                  <Button
                    size="sm"
                    onClick={handleAddAccount}
                    disabled={isDeletingAccount}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Thêm tài khoản
                  </Button>
                </div>

                {partner.accounts && partner.accounts.length > 0 ? (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Số tài khoản</TableHead>
                          <TableHead>Tên tài khoản</TableHead>
                          <TableHead>Ngân hàng</TableHead>
                          <TableHead>Loại</TableHead>
                          <TableHead className="w-[100px]">Thao tác</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {partner.accounts.map((account) => (
                          <TableRow key={account.id}>
                            <TableCell className="font-medium">
                              {account.accountNumber}
                            </TableCell>
                            <TableCell>{account.accountHolder}</TableCell>
                            <TableCell>{account.bankName}</TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {ACCOUNT_TYPE_LABELS[account.accountType]}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handleEditAccount(account)}
                                  disabled={isDeletingAccount}
                                >
                                  <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8 text-red-600 hover:text-red-700"
                                  onClick={() => handleDeleteAccount(account)}
                                  disabled={isDeletingAccount}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="border rounded-lg p-8 text-center">
                    <CreditCard className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-4">
                      Chưa có tài khoản ngân hàng
                    </p>
                    <Button size="sm" onClick={handleAddAccount}>
                      <Plus className="mr-2 h-4 w-4" />
                      Thêm tài khoản đầu tiên
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                Không tìm thấy nhà cung cấp/chủ đầu tư
              </p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Account Form Dialog */}
      <AccountFormDialog
        open={accountDialogOpen}
        onOpenChange={setAccountDialogOpen}
        partnerId={partnerId}
        account={editingAccount}
      />
    </>
  )
}
