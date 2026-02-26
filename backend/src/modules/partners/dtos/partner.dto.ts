import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";
import { BaseResponseDto } from "@/common/dtos/base.dto.js";

// Partner Type Enum
const PartnerTypeEnum = z.enum(["SUPPLIER", "INVESTOR", "CONTRACTOR"]);
export type PartnerType = z.infer<typeof PartnerTypeEnum>;

// Create Partner DTO
export const createPartnerSchema = z.object({
  name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  taxCode: z
    .string({ message: MSG.VALIDATION.REQUIRED })
    .min(10, "Mã số thuế phải có ít nhất 10 ký tự")
    .max(14, "Mã số thuế không được vượt quá 14 ký tự"),
  address: z.string(),
  type: PartnerTypeEnum,
  representativeName: z.string(),
  representativePosition: z.string(),
});

export type CreatePartnerDto = z.infer<typeof createPartnerSchema>;

// Update Partner DTO
export const updatePartnerSchema = z.object({
  name: z.string().min(1).optional(),
  taxCode: z
    .string()
    .min(10, "Mã số thuế phải có ít nhất 10 ký tự")
    .max(14, "Mã số thuế không được vượt quá 14 ký tự")
    .optional(),
  address: z.string().optional(),
  type: PartnerTypeEnum.optional(),
  representativeName: z.string().optional(),
  representativePosition: z.string().optional(),
});

export type UpdatePartnerDto = z.infer<typeof updatePartnerSchema>;

// Partner Response DTO
export interface PartnerResponseDto extends BaseResponseDto {
  name: string | null;
  taxCode: string | null;
  address: string | null;
  type: PartnerType | null;
  representativeName: string | null;
  representativePosition: string | null;
  accounts?: PartnerAccountResponseDto[];
}

// Partner Account Response DTO
export interface PartnerAccountResponseDto extends BaseResponseDto {
  partnerId: string | null;
  accountType: string | null;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  branch: string | null;
  isActive: boolean | null;
}

// Query params for listing partners
export const getPartnersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(10).optional(),
  search: z.string().optional(),
  type: PartnerTypeEnum.optional(),
});

export type GetPartnersQueryDto = z.infer<typeof getPartnersQuerySchema>;
