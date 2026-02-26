import { z } from "zod";
import { MSG } from "../../../common/constants/messages.vi.js";

/**
 * Phase Document DTOs with Zod Validation
 * Handles Phase Document creation and updates
 */

// ===========================
// CREATE PHASE DOC SCHEMA
// ===========================

export const createPhaseDocSchema = z.object({
  name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  description: z.string().optional(),
  status: z.string().optional(),
  createdBy: z.string().optional(), // User ID who created the document
});

// ===========================
// UPDATE PHASE DOC SCHEMA
// ===========================

export const updatePhaseDocSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  status: z.string().optional(),
});

// ===========================
// TYPES
// ===========================

export type CreatePhaseDocDto = z.infer<typeof createPhaseDocSchema>;
export type UpdatePhaseDocDto = z.infer<typeof updatePhaseDocSchema>;

// ===========================
// RESPONSE TYPES
// ===========================

export interface PhaseDocResponse {
  id: string;
  projectId: string | null;
  phaseId: string | null;
  name: string | null;
  filePath: string | null;
  fileType: string | null; // 'PDF', 'IMAGE', 'WORD', 'OTHER'
  description: string | null;
  status: string | null;
  createdBy: string | null;
  createdAt: Date;
  phase?: {
    id: string;
    code: string | null;
    name: string | null;
  } | null;
}
