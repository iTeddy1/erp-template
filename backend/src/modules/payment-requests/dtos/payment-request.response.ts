import { BaseResponseDto } from "@/common/dtos/base.dto.js";
import { BaseResponse } from "@/common/interfaces/base.interface.js";

/**
 * Payment Request Status Enum - Multi-step approval workflow
 */
export type PaymentRequestStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "MANAGER_APPROVED"
  | "ACCOUNTANT_APPROVED"
  | "DIRECTOR_APPROVED"
  | "REJECTED"
  | "PAID";

/**
 * Payment Method Enum
 */
export type PaymentMethod = "TRANSFER" | "CASH";

/**
 * Payment Request File Interface
 */
export interface PaymentRequestFileResponse extends BaseResponseDto {
  paymentRequestId: string;
  fileName: string;
  filePath: string;
}

/**
 * Payment Request Log Interface - Workflow history
 */
export interface PaymentRequestLogResponse {
  id: string;
  paymentRequestId: string;
  userId: string | null;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
  createdAt: Date;
  user?: {
    id: string;
    name: string | null;
    email: string | null;
    department: string | null;
  } | null;
}

/**
 * Payment Request Response Interface
 * Critical: amount is number (transformed from Prisma Decimal in service)
 */
export interface PaymentRequestResponse extends BaseResponse {
  projectId: string | null;
  partnerId: string | null;
  invoiceId: string | null;
  amount: number | null;
  content: string | null;
  status: PaymentRequestStatus | null;
  paymentMethod: PaymentMethod | null;
  rejectionReason: string | null;
  approvedAt: Date | null;
  approvedBy: string | null;
  createdBy: string | null;
  project?: {
    id: string;
    code: string;
    name: string;
    totalValue?: number | null;
    investor?: {
      id: string;
      name: string | null;
      address?: string | null;
      representativeName?: string | null;
      representativePosition?: string | null;
    } | null;
  } | null; // Optional nested project
  partner?: {
    id: string;
    name: string | null;
    taxCode: string | null;
  } | null; // Optional nested partner
  invoice?: {
    id: string;
    invoiceNumber: string;
    issueDate: Date;
    direction: string;
    status: string;
    amount?: number | null;
    totalAmount?: number | null;
  } | null; // Optional nested invoice
  creator?: {
    id: string;
    name: string | null;
    email: string | null;
    department: string | null;
  } | null; // Optional nested creator user
  approver?: {
    id: string;
    name: string | null;
    email: string | null;
    department: string | null;
  } | null; // Optional nested approver user
  approvals?: Array<{
    id: string;
    step: number | null;
    status: string | null;
    signedAt: Date | null;
    approverId: string | null;
  }>; // Optional nested approvals
  files?: PaymentRequestFileResponse[]; // Attached files
  logs?: PaymentRequestLogResponse[]; // Workflow history logs
}
