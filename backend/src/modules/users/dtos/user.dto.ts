import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";
import { UserRole } from "@prisma/client";
import { BaseResponseDto } from "@/common/dtos/base.dto.js";

const userRoleValues = Object.values(UserRole) as [string, ...string[]];

// Create User DTO
export const createUserSchema = z.object({
  name: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
  email: z.email(MSG.VALIDATION.INVALID_EMAIL),
  password: z.string({ message: MSG.VALIDATION.REQUIRED }).min(6, MSG.VALIDATION.PASSWORD_MIN),
  role: z.enum(userRoleValues, { message: MSG.USER.INVALID_ROLE }).default("STAFF"),
  department: z.string(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;

// Update User DTO
export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  email: z.email(MSG.VALIDATION.INVALID_EMAIL).optional(),
  password: z.string().min(6, MSG.VALIDATION.PASSWORD_MIN).optional(),
  role: z.enum(userRoleValues, { message: MSG.USER.INVALID_ROLE }).optional(),
  department: z.string().optional(),
});

export type UpdateUserDto = z.infer<typeof updateUserSchema>;

export interface UserResponseDto extends BaseResponseDto {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
}

export const getUsersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1).optional(),
  limit: z.coerce.number().int().positive().max(100).default(10).optional(),
  search: z.string().optional(),
  role: z.enum(userRoleValues).optional(),
});

export type GetUsersQueryDto = z.infer<typeof getUsersQuerySchema>;
