import { z } from 'zod';
import { MSG } from '@/common/constants/messages.vi.js';

/**
 * Invoice DTOs with Zod Validation
 * Handles Invoice creation, updates, and queries
 */

// Invoice Direction: IN (from Suppliers) or OUT (to Investors)
const invoiceDirectionSchema = z.enum(['IN', 'OUT'], {
  message: 'Hướng hóa đơn phải là: IN (Đầu vào) hoặc OUT (Đầu ra)',
});

// Invoice Status: DRAFT, PENDING, PAID, CANCELLED
const invoiceStatusSchema = z.enum(['DRAFT', 'PENDING', 'PAID', 'CANCELLED'], {
  message: 'Trạng thái hóa đơn phải là: DRAFT, PENDING, PAID, hoặc CANCELLED',
});

// VAT Rate: 0%, 5%, 8%, 10%
const vatRateSchema = z.number()
  .int('VAT Rate phải là số nguyên')
  .refine((val) => [0, 5, 8, 10].includes(val), {
    message: 'VAT Rate phải là 0, 5, 8 hoặc 10',
  });

// Create Invoice Schema
export const createInvoiceSchema = z.object({
  projectId: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  partnerId: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  invoiceNumber: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  issueDate: z.string({ message: MSG.VALIDATION.REQUIRED }).refine((val) => {
    return !isNaN(Date.parse(val));
  }, { message: MSG.VALIDATION.INVALID_DATE }),
  direction: invoiceDirectionSchema,
  status: invoiceStatusSchema.optional().default('DRAFT'),
  // Financial fields - only amount and vatRate are required input
  amount: z.number({ message: MSG.VALIDATION.INVALID_NUMBER })
    .nonnegative('Giá trị không được âm'),
  vatRate: vatRateSchema,
  // Attachment
  attachmentUrl: z.string().optional(),
});

// Update Invoice Schema
export const updateInvoiceSchema = z.object({
  projectId: z.string().min(1).optional(),
  partnerId: z.string().min(1).optional(),
  invoiceNumber: z.string().min(1).optional(),
  issueDate: z.string().optional().refine((val) => {
    if (!val) return true;
    return !isNaN(Date.parse(val));
  }, { message: MSG.VALIDATION.INVALID_DATE }),
  direction: invoiceDirectionSchema.optional(),
  status: invoiceStatusSchema.optional(),
  // Financial fields
  amount: z.number().nonnegative('Giá trị không được âm').optional(),
  vatRate: vatRateSchema.optional(),
  // Attachment
  attachmentUrl: z.string().optional(),
});

// Query Schema for GET /invoices
export const getInvoicesQuerySchema = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('10'),
  projectId: z.string().optional(), // Filter by project
  partnerId: z.string().optional(), // Filter by partner
  direction: invoiceDirectionSchema.optional(), // Filter by direction (IN/OUT)
  status: invoiceStatusSchema.optional(), // Filter by status
  groupByProject: z.string().optional(), // Enable grouping by project
});

// Type inference
export type CreateInvoiceDto = z.infer<typeof createInvoiceSchema>;
export type UpdateInvoiceDto = z.infer<typeof updateInvoiceSchema>;
export type GetInvoicesQueryDto = z.infer<typeof getInvoicesQuerySchema>;
