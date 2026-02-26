import { z } from "zod";

/**
 * Document DTOs - Zod Schemas for Document Management
 */

// ===========================
// STANDARD DOC SCHEMAS
// ===========================

export const createStandardDocSchema = z.object({
  phaseLabel: z.string().optional(),
  content: z.string().min(1, "Nội dung là bắt buộc"),
  isPhaseHeader: z.boolean().default(false),
  excelRow: z.number().int().positive("Số thứ tự dòng phải là số dương"),
  templateUrl: z.string().optional(),
});

export const updateStandardDocSchema = z.object({
  phaseLabel: z.string().optional(),
  content: z.string().optional(),
  isPhaseHeader: z.boolean().optional(),
  excelRow: z.number().int().positive().optional(),
  templateUrl: z.string().nullable().optional(),
});

// ===========================
// PROJECT DOC SCHEMAS
// ===========================

export const updateProjectDocSchema = z.object({
  docNumber: z.string().nullable().optional(),
  signedDate: z.string().nullable().optional(),
  signer: z.string().nullable().optional(),
  content: z.string().nullable().optional(),
  displayOrder: z.string().nullable().optional(),
  isPhaseHeader: z.boolean().optional(),
  phaseLabel: z.string().nullable().optional(),
});

export const generateDocSchema = z.object({
  variables: z.record(z.string(), z.string()).optional(), // Custom variables if needed
});

// ===========================
// CREATE PROJECT DOC SCHEMA (New flexible row)
// ===========================

export const createProjectDocSchema = z.object({
  content: z.string().optional(),
  displayOrder: z.string().optional(),
  isPhaseHeader: z.boolean().default(false),
  phaseLabel: z.string().optional(),
  sortOrder: z.number().int().optional(),
});

// ===========================
// REORDER SCHEMA
// ===========================

export const reorderProjectDocsSchema = z.object({
  items: z.array(
    z.object({
      id: z.string().uuid(),
      sortOrder: z.number().int(),
    }),
  ),
});

// ===========================
// BULK DELETE SCHEMA
// ===========================

export const bulkDeleteProjectDocsSchema = z.object({
  docIds: z.array(z.string().uuid()).min(1, "Phải chọn ít nhất một tài liệu để xóa"),
});

// ===========================
// QUERY SCHEMAS
// ===========================

export const getProjectDocsQuerySchema = z.object({
  includeStandardDoc: z.enum(["true", "false"]).optional().default("true"),
});

// ===========================
// TYPES
// ===========================

export type CreateStandardDocDto = z.infer<typeof createStandardDocSchema>;
export type UpdateStandardDocDto = z.infer<typeof updateStandardDocSchema>;
export type UpdateProjectDocDto = z.infer<typeof updateProjectDocSchema>;
export type GenerateDocDto = z.infer<typeof generateDocSchema>;
export type GetProjectDocsQueryDto = z.infer<typeof getProjectDocsQuerySchema>;
export type CreateProjectDocDto = z.infer<typeof createProjectDocSchema>;
export type ReorderProjectDocsDto = z.infer<typeof reorderProjectDocsSchema>;
export type BulkDeleteProjectDocsDto = z.infer<typeof bulkDeleteProjectDocsSchema>;
