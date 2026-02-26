import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";

// Payment Request Status - Multi-step approval workflow
const paymentRequestStatusSchema = z.enum(
  ["DRAFT", "SUBMITTED", "MANAGER_APPROVED", "ACCOUNTANT_APPROVED", "DIRECTOR_APPROVED", "REJECTED", "PAID"],
  {
    message:
      "Trạng thái phải là: DRAFT, SUBMITTED, MANAGER_APPROVED, ACCOUNTANT_APPROVED, DIRECTOR_APPROVED, REJECTED, hoặc PAID",
  },
);

// Payment Method
const paymentMethodSchema = z.enum(["TRANSFER", "CASH"], {
  message: "Phương thức thanh toán phải là: TRANSFER hoặc CASH",
});

// Create Payment Request Schema
export const createPaymentRequestSchema = z.object({
  projectId: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  partnerId: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  invoiceId: z.string(),
  amount: z.union([
    z.number({ message: MSG.VALIDATION.INVALID_NUMBER }).positive(MSG.VALIDATION.POSITIVE_NUMBER),
    z.string().transform(val => parseFloat(val)),
  ]),
  content: z.string(),
  status: paymentRequestStatusSchema.default("DRAFT"),
  paymentMethod: paymentMethodSchema.optional(),
});

// Update Payment Request Schema
export const updatePaymentRequestSchema = z.object({
  projectId: z.string().min(1).optional(),
  partnerId: z.string().min(1).optional(),
  invoiceId: z.string().nullable().optional(), // Can set or clear invoice link
  amount: z
    .union([z.number().positive(MSG.VALIDATION.POSITIVE_NUMBER), z.string().transform(val => parseFloat(val))])
    .optional(),
  content: z.string().optional(),
  status: paymentRequestStatusSchema.optional(),
  paymentMethod: paymentMethodSchema.optional(),
});

// Update Status Schema - For workflow transitions
export const updateStatusSchema = z.object({
  status: paymentRequestStatusSchema,
  note: z.string().optional(),
});

// Query Schema for GET /payment-requests
export const getPaymentRequestsQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
  projectId: z.string().optional(),
  status: paymentRequestStatusSchema.optional(),
});

// Type inference
export type CreatePaymentRequestDto = z.infer<typeof createPaymentRequestSchema>;
export type UpdatePaymentRequestDto = z.infer<typeof updatePaymentRequestSchema>;
export type UpdateStatusDto = z.infer<typeof updateStatusSchema>;
export type GetPaymentRequestsQueryDto = z.infer<typeof getPaymentRequestsQuerySchema>;
