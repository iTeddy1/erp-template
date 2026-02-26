import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";

// Account Type Enum
const AccountTypeEnum = z.enum(["BANK", "TREASURY"]);
export type AccountType = z.infer<typeof AccountTypeEnum>;

// Create Partner Account DTO
export const createPartnerAccountSchema = z.object({
  accountType: AccountTypeEnum,
  bankName: z.string(),
  accountNumber: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  accountHolder: z.string(),
  branch: z.string(),
  isActive: z.boolean().default(true),
});

export type CreatePartnerAccountDto = z.infer<typeof createPartnerAccountSchema>;

// Update Partner Account DTO
export const updatePartnerAccountSchema = z.object({
  accountType: AccountTypeEnum.optional(),
  bankName: z.string().optional(),
  accountNumber: z.string().min(1).optional(),
  accountHolder: z.string().optional(),
  branch: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type UpdatePartnerAccountDto = z.infer<typeof updatePartnerAccountSchema>;
