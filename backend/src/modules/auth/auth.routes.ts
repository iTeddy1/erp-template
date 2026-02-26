import { FastifyInstance } from 'fastify';
import { AuthController } from './auth.controller.js';

/**
 * Auth Routes
 */
export async function authRoutes(
  fastify: FastifyInstance,
  controller: AuthController
) {
  // Login
  fastify.post('/auth/login', {
    handler: controller.login.bind(controller),
  });

  // Get current user (requires authentication)
  fastify.get('/auth/me', {
    preHandler: [fastify.authenticate],
    handler: controller.getCurrentUser.bind(controller),
  });
}
