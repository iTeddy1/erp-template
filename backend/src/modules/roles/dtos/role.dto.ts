import { z } from 'zod';
import { MSG } from '../../../common/constants/messages.vi.js';

/**
 * Role DTOs and Validation Schemas
 */

// Create Role DTO
export const createRoleSchema = z.object({
  code: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
});

export type CreateRoleDto = z.infer<typeof createRoleSchema>;

// Update Role DTO
export const updateRoleSchema = z.object({
  code: z.string().min(1).optional(),
  name: z.string().min(1).optional(),
});

export type UpdateRoleDto = z.infer<typeof updateRoleSchema>;

// Role Response DTO
export interface RoleResponseDto {
  id: string;
  code: string | null;
  name: string | null;
}

// Query params for listing roles
export const getRolesQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(10).optional(),
  search: z.string().optional(),
});

export type GetRolesQueryDto = z.infer<typeof getRolesQuerySchema>;
