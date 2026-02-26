/**
 * Finance Types & Interfaces
 * Finance Module (Invoices & Payment Requests)
 */

import type { ApiResponse, PaginatedApiResponse } from '@/types/api'
import type { BaseEntity } from '@/types/base'

/**
 * ============================================================================
 * ENUMS & TYPES
 * ============================================================================
 */

/**
 * Invoice Direction (Type)
 */
export type InvoiceDirection = 'IN' | 'OUT'

/**
 * Invoice Status
 */
export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'CANCELLED'

/**
 * VAT Rate Options
 */
export type VatRate = 0 | 5 | 8 | 10

/**
 * Payment Request Status - Multi-step approval workflow
 */
export type PaymentRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'MANAGER_APPROVED'
  | 'ACCOUNTANT_APPROVED'
  | 'DIRECTOR_APPROVED'
  | 'REJECTED'
  | 'PAID'

/**
 * Payment Method
 */
export type PaymentMethod = 'TRANSFER' | 'CASH'

/**
 * ============================================================================
 * ENTITIES
 * ============================================================================
 */

/**
 * Invoice Entity
 */
export interface Invoice extends BaseEntity {
  projectId: string
  partnerId: string
  invoiceNumber: string
  issueDate: string
  dueDate?: string
  direction: InvoiceDirection
  status: InvoiceStatus
  // Financial fields
  amount: number // Subtotal before VAT
  vatRate: VatRate // VAT percentage (0, 5, 8, 10)
  vatAmount: number // Calculated: amount * vatRate / 100
  totalAmount: number // Calculated: amount + vatAmount
  // Additional info
  description?: string
  // Attachment
  attachmentUrl?: string
  // Relations (optional, loaded when requested)
  partner?: {
    id: string
    name: string
    taxCode: string
  }
  project?: {
    id: string
    code: string
    name: string
  }
}

/**
 * Invoice grouped by project
 */
export interface InvoiceGroup {
  projectId: string
  projectCode: string
  projectName: string
  invoices: Invoice[]
  totalRevenue: number // Sum of totalAmount where direction = 'OUT'
  totalExpense: number // Sum of totalAmount where direction = 'IN'
}

/**
 * Payment Request File
 */
export interface PaymentRequestFile {
  id: string
  paymentRequestId: string
  fileName: string
  filePath: string
  createdAt: string
}

/**
 * Payment Request Log - Workflow history
 */
export interface PaymentRequestLog {
  id: string
  paymentRequestId: string
  userId: string | null
  action: string
  fromStatus: string | null
  toStatus: string | null
  note: string | null
  createdAt: string
  user?: {
    id: string
    name: string | null
    email: string | null
    department: string | null
  } | null
}

/**
 * Payment Request Entity
 */
export interface PaymentRequest extends BaseEntity {
  projectId: string
  partnerId: string
  invoiceId: string
  amount: number
  content: string
  status: PaymentRequestStatus
  paymentMethod?: PaymentMethod | null
  rejectionReason?: string | null
  approvedAt?: string
  approvedBy?: string
  comment?: string
  createdBy: string
  // Relations (optional, loaded when requested)
  project?: {
    id: string
    code: string
    name: string
  }
  partner?: {
    id: string
    name: string
    taxCode: string
  }
  invoice?: {
    id: string
    invoiceNumber: string
    issueDate: string
    direction: InvoiceDirection
    status: InvoiceStatus
    amount?: number
    totalAmount?: number
  }
  creator?: {
    id: string
    name: string
    email: string
    department?: string
  }
  approver?: {
    id: string
    name: string
    email: string
    department?: string
  }
  // Attached files
  files?: PaymentRequestFile[]
  // Workflow history logs
  logs?: PaymentRequestLog[]
}

/**
 * ============================================================================
 * INPUT TYPES
 * ============================================================================
 */

/**
 * Create Invoice Input
 */
export interface CreateInvoiceInput {
  projectId: string
  partnerId: string
  invoiceNumber: string
  issueDate: string
  direction: InvoiceDirection
  status: InvoiceStatus
  // Only amount and vatRate are sent - vatAmount and totalAmount are calculated by backend
  amount: number
  vatRate: VatRate
  attachment?: File
}

/**
 * Update Invoice Input
 */
export interface UpdateInvoiceInput {
  projectId?: string
  partnerId?: string
  invoiceNumber?: string
  issueDate?: string
  direction?: InvoiceDirection
  status?: InvoiceStatus
  amount?: number
  vatRate: VatRate
  attachment?: File
}

/**
 * Create Payment Request Input
 */
export interface CreatePaymentRequestInput {
  projectId: string
  partnerId: string
  invoiceId: string
  amount: number
  content: string
  status: PaymentRequestStatus
  paymentMethod?: PaymentMethod
  files?: File[] // Multiple file attachments
}

/**
 * Update Payment Request Input
 */
export interface UpdatePaymentRequestInput {
  projectId?: string
  partnerId?: string
  invoiceId?: string | null
  amount?: number
  content?: string
  status?: PaymentRequestStatus
  paymentMethod?: PaymentMethod
  files?: File[] // Additional file attachments
}

/**
 * Approve Payment Request Input (Status transition)
 */
export interface ApprovePaymentRequestInput {
  status: PaymentRequestStatus
  note?: string
}

/**
 * ============================================================================
 * QUERY PARAMS
 * ============================================================================
 */

/**
 * Invoices Query Parameters
 */
export interface InvoicesQueryParams {
  page?: number
  limit?: number
  search?: string
  direction?: InvoiceDirection
  status?: InvoiceStatus
  projectId?: string
  partnerId?: string
}

/**
 * Payment Requests Query Parameters
 */
export interface PaymentRequestsQueryParams {
  page?: number
  limit?: number
  search?: string
  status?: PaymentRequestStatus
  projectId?: string
  partnerId?: string
}

/**
 * ============================================================================
 * RESPONSE TYPES
 * ============================================================================
 */

export type InvoicesResponse = PaginatedApiResponse<Invoice>
export type AllInvoicesResponse = ApiResponse<Invoice[]>
export type InvoiceResponse = ApiResponse<Invoice>

export type PaymentRequestsResponse = PaginatedApiResponse<PaymentRequest>
export type PaymentRequestResponse = ApiResponse<PaymentRequest>

/**
 * ============================================================================
 * UI HELPERS
 * ============================================================================
 */

/**
 * Invoice Direction Labels (Vietnamese)
 */
export const INVOICE_DIRECTION_LABELS: Record<InvoiceDirection, string> = {
  IN: 'Đầu vào',
  OUT: 'Đầu ra',
}

/**
 * Invoice Status Labels (Vietnamese)
 */
export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  DRAFT: 'Nháp',
  PENDING: 'Chờ thanh toán',
  PAID: 'Đã thanh toán',
  CANCELLED: 'Đã hủy',
}

/**
 * Payment Request Status Labels (Vietnamese)
 */
export const PAYMENT_REQUEST_STATUS_LABELS: Record<
  PaymentRequestStatus,
  string
> = {
  DRAFT: 'Nháp',
  SUBMITTED: 'Chờ duyệt',
  MANAGER_APPROVED: 'Trưởng phòng đã duyệt',
  ACCOUNTANT_APPROVED: 'Kế toán đã duyệt',
  DIRECTOR_APPROVED: 'Giám đốc đã duyệt',
  REJECTED: 'Từ chối',
  PAID: 'Đã thanh toán',
}

/**
 * Payment Method Labels (Vietnamese)
 */
export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  TRANSFER: 'Chuyển khoản',
  CASH: 'Tiền mặt',
}

/**
 * Invoice Direction Options for Select
 */
export const INVOICE_DIRECTION_OPTIONS = [
  { value: 'IN' as InvoiceDirection, label: 'Đầu vào (Chi phí)' },
  { value: 'OUT' as InvoiceDirection, label: 'Đầu ra (Doanh thu)' },
]

/**
 * VAT Rate Options for Select
 */
export const VAT_RATE_OPTIONS = [
  { value: 0 as VatRate, label: '0%' },
  { value: 5 as VatRate, label: '5%' },
  { value: 8 as VatRate, label: '8%' },
  { value: 10 as VatRate, label: '10%' },
]

/**
 * Invoice Status Options for Select
 */
export const INVOICE_STATUS_OPTIONS = [
  { value: 'DRAFT' as InvoiceStatus, label: 'Nháp' },
  { value: 'PENDING' as InvoiceStatus, label: 'Chờ thanh toán' },
  { value: 'PAID' as InvoiceStatus, label: 'Đã thanh toán' },
  { value: 'CANCELLED' as InvoiceStatus, label: 'Đã hủy' },
]

/**
 * Payment Request Status Options for Select
 */
export const PAYMENT_REQUEST_STATUS_OPTIONS = [
  { value: 'DRAFT' as PaymentRequestStatus, label: 'Nháp' },
  { value: 'SUBMITTED' as PaymentRequestStatus, label: 'Chờ duyệt' },
  {
    value: 'MANAGER_APPROVED' as PaymentRequestStatus,
    label: 'Trưởng phòng đã duyệt',
  },
  {
    value: 'ACCOUNTANT_APPROVED' as PaymentRequestStatus,
    label: 'Kế toán đã duyệt',
  },
  {
    value: 'DIRECTOR_APPROVED' as PaymentRequestStatus,
    label: 'Giám đốc đã duyệt',
  },
  { value: 'REJECTED' as PaymentRequestStatus, label: 'Từ chối' },
  { value: 'PAID' as PaymentRequestStatus, label: 'Đã thanh toán' },
]

/**
 * Payment Method Options for Select
 */
export const PAYMENT_METHOD_OPTIONS = [
  { value: 'TRANSFER' as PaymentMethod, label: 'Chuyển khoản' },
  { value: 'CASH' as PaymentMethod, label: 'Tiền mặt' },
]

/**
 * Invoice Status Colors for Badge
 */
export const INVOICE_STATUS_COLORS: Record<
  InvoiceStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  DRAFT: 'outline',
  PENDING: 'secondary',
  PAID: 'default',
  CANCELLED: 'destructive',
}

/**
 * Payment Request Status Colors for Badge
 */
export const PAYMENT_REQUEST_STATUS_COLORS: Record<
  PaymentRequestStatus,
  'default' | 'secondary' | 'destructive' | 'outline'
> = {
  DRAFT: 'secondary',
  SUBMITTED: 'outline',
  MANAGER_APPROVED: 'default',
  ACCOUNTANT_APPROVED: 'default',
  DIRECTOR_APPROVED: 'default',
  REJECTED: 'destructive',
  PAID: 'default',
}

/**
 * Helper function to calculate VAT preview on client side
 */
export const calculateVatPreview = (amount: number, vatRate: VatRate) => {
  const vatAmount = amount * (vatRate / 100)
  const totalAmount = amount + vatAmount
  return { vatAmount, totalAmount }
}
