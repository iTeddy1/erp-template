import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";

/**
 * Project DTOs with Zod Validation
 * Handles Project creation, updates, and queries
 */

// Create Project Schema
export const createProjectSchema = z
  .object({
    code: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
    name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
    investorId: z.uuid(),
    contractorId: z.uuid(),
    totalValue: z.number({ message: MSG.VALIDATION.INVALID_NUMBER }).positive(MSG.VALIDATION.POSITIVE_NUMBER),
    startDate: z.string().refine(
      val => {
        if (!val) return true;
        return !isNaN(Date.parse(val));
      },
      { message: MSG.VALIDATION.INVALID_DATE },
    ),
    endDate: z.string().refine(
      val => {
        if (!val) return true;
        return !isNaN(Date.parse(val));
      },
      { message: MSG.VALIDATION.INVALID_DATE },
    ),
    status: z.enum(["PREPARATION", "CONSTRUCTION", "COMPLETED", "WARRANTY"], {
      message: "Trạng thái phải là: PREPARATION, CONSTRUCTION, COMPLETED, hoặc WARRANTY",
    }),
  })
  .refine(
    data => {
      // Date validation: endDate must be >= startDate if both present
      if (data.startDate && data.endDate) {
        const start = new Date(data.startDate);
        const end = new Date(data.endDate);
        return end >= start;
      }
      return true;
    },
    {
      message: MSG.PROJECT.INVALID_DATE,
      path: ["endDate"],
    },
  );

// Update Project Schema (all fields optional except validation logic)
export const updateProjectSchema = z
  .object({
    code: z.string().min(1).optional(),
    name: z.string().min(1).optional(),
    investorId: z.uuid().optional(),
    contractorId: z.uuid().optional().nullable(),
    totalValue: z.number().positive(MSG.VALIDATION.POSITIVE_NUMBER).optional(),
    startDate: z
      .string()
      .optional()
      .refine(
        val => {
          if (!val) return true;
          return !isNaN(Date.parse(val));
        },
        { message: MSG.VALIDATION.INVALID_DATE },
      ),
    endDate: z
      .string()
      .optional()
      .refine(
        val => {
          if (!val) return true;
          return !isNaN(Date.parse(val));
        },
        { message: MSG.VALIDATION.INVALID_DATE },
      ),
    status: z
      .enum(["PREPARATION", "CONSTRUCTION", "COMPLETED", "WARRANTY"], {
        message: "Trạng thái phải là: PREPARATION, CONSTRUCTION, COMPLETED, hoặc WARRANTY",
      })
      .optional(),
  })
  .refine(
    data => {
      // Note: For updates, we need to check dates in service layer where we have current data
      return true;
    },
    {
      message: MSG.PROJECT.INVALID_DATE,
      path: ["endDate"],
    },
  );

// Query Schema for GET /projects
export const getProjectsQuerySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
  search: z.string().optional(),
  status: z.string().optional(),
  includePhases: z.string().optional(),
});

// Type inference
export type CreateProjectDto = z.infer<typeof createProjectSchema>;
export type UpdateProjectDto = z.infer<typeof updateProjectSchema>;
export type GetProjectsQueryDto = z.infer<typeof getProjectsQuerySchema>;
