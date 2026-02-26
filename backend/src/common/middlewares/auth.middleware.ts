import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from '@/modules/auth/auth.service.js';
import { UserRepository } from '@/modules/users/user.repository.js';
import { UnauthorizedError } from '../exceptions/app-error.js';
import { MSG } from '../constants/messages.vi.js';
import { UserRole } from '@prisma/client';

/**
 * Authenticated User attached to request
 */
export interface AuthenticatedUser {
  id: string;
  name: string | null;
  email: string | null;
  role: UserRole;
  department: string | null;
}

/**
 * Extend FastifyRequest to include user
 */
declare module 'fastify' {
  interface FastifyRequest {
    user: AuthenticatedUser;
  }
}

/**
 * JWT Authentication Middleware
 * Verifies JWT token and attaches user to request
 */
export function createAuthMiddleware(authService: AuthService, userRepository: UserRepository) {
  return async function authenticate(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Get token from Authorization header
      const authHeader = request.headers.authorization;

      if (!authHeader) {
        throw new UnauthorizedError(MSG.ERROR.UNAUTHORIZED);
      }

      // Extract token (format: "Bearer <token>")
      const parts = authHeader.split(' ');

      if (parts.length !== 2 || parts[0] !== 'Bearer') {
        throw new UnauthorizedError(MSG.ERROR.INVALID_TOKEN);
      }

      const token = parts[1];

      // Verify token
      const payload = authService.verifyToken(token);

      // Fetch user from database to get latest data
      const user = await userRepository.findById(payload.userId);

      if (!user) {
        throw new UnauthorizedError(MSG.ERROR.UNAUTHORIZED);
      }

      // Attach user to request
      request.user = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        // Custom field
        department: user.department,
      };
    } catch (error) {
      throw error;
    }
  };
}
