import { BaseResponse } from "@/common/interfaces/base.interface.js";

/**
 * Invoice Direction Enum
 */
export type InvoiceDirection = "IN" | "OUT";

/**
 * Invoice Status Enum
 */
export type InvoiceStatus = "DRAFT" | "PENDING" | "PAID" | "CANCELLED";

/**
 * Invoice Response Interface
 * Critical: amount, vatAmount, and totalAmount are numbers (transformed from Prisma Decimal in service)
 */
export interface InvoiceResponse extends BaseResponse {
  projectId: string | null;
  partnerId: string | null;
  invoiceNumber: string | null;
  issueDate: Date | null;
  direction: InvoiceDirection | null;
  status: InvoiceStatus | null;
  // Financial fields
  amount: number | null; // Subtotal before VAT
  vatRate: number | null; // VAT percentage (0, 5, 8, 10)
  vatAmount: number | null; // Calculated: amount * vatRate / 100
  totalAmount: number | null; // Calculated: amount + vatAmount
  // Attachment
  attachmentUrl: string | null;
  // Relations
  partner?: {
    id: string;
    name: string | null;
    taxCode: string | null;
  } | null;
  project?: {
    id: string;
    code: string;
    name: string;
  } | null;
}
