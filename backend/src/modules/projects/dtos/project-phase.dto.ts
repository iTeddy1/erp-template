import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";

/**
 * Project Phase DTOs with Zod Validation
 */

// Create Phase Schema
export const createPhaseSchema = z.object({
  code: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED).optional(),
  name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED).optional(),
});

// Update Phase Schema
export const updatePhaseSchema = z.object({
  code: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
});

// Type inference
export type CreatePhaseDto = z.infer<typeof createPhaseSchema>;
export type UpdatePhaseDto = z.infer<typeof updatePhaseSchema>;
