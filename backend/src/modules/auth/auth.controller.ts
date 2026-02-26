import { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service.js';
import { LoginDto, loginSchema } from './dtos/auth.dto.js';
import { MSG } from '../../common/constants/messages.vi.js';

/**
 * Auth Controller - Authentication HTTP handlers
 */
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * POST /auth/login - User login
   */
  async login(request: FastifyRequest<{ Body: LoginDto }>, reply: FastifyReply) {
    try {
      const dto = loginSchema.parse(request.body);
      const result = await this.authService.login(dto);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.LOGIN,
        data: result,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * GET /auth/me - Get current user info
   */
  async getCurrentUser(request: FastifyRequest, reply: FastifyReply) {
    try {
      // User is attached to request by authenticate middleware
      const user = (request as any).user;

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: user,
      });
    } catch (error) {
      throw error;
    }
  }
}
