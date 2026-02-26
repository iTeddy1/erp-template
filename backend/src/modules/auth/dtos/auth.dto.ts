import { z } from "zod";
import { MSG } from "@/common/constants/messages.vi.js";
import { UserRole } from "@prisma/client";

/**
 * Auth DTOs and Validation Schemas
 */

// Login DTO
export const loginSchema = z.object({
  email: z.email(MSG.VALIDATION.INVALID_EMAIL),
  password: z.string({ message: MSG.VALIDATION.REQUIRED }).min(1, MSG.VALIDATION.REQUIRED),
});

export type LoginDto = z.infer<typeof loginSchema>;

// Login Response DTO
export interface LoginResponseDto {
  accessToken: string;
  user: {
    id: string;
    name: string | null;
    email: string | null;
    role: UserRole;
    department: string | null;
  };
}

export interface JwtPayload {
  userId: string;
  email: string | null;
  role: UserRole;
  department: string | null;
}
