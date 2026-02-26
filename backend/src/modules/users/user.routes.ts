import { FastifyInstance } from 'fastify';
import { UserController } from './user.controller.js';
import { requireRole } from '@/common/guards/role.guard.js';
import { RBAC } from '@/common/config/permissions.js';

/**
 * User Routes
 * Protected by authentication and role-based access control
 */
export async function userRoutes(
  fastify: FastifyInstance,
  controller: UserController
) {
  // Get all users - Requires ADMIN or MANAGER
  fastify.get('/users', {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.VIEW_USERS)],
    handler: controller.getUsers.bind(controller),
  });

  // Get user by ID - Requires ADMIN or MANAGER
  fastify.get('/users/:id', {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.VIEW_USERS)],
    handler: controller.getUserById.bind(controller),
  });

  // Create new user - Requires ADMIN only
  fastify.post('/users', {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.createUser.bind(controller),
  });

  // Update user - Requires ADMIN only
  fastify.patch('/users/:id', {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.updateUser.bind(controller),
  });

  // Delete user - Requires ADMIN only
  fastify.delete('/users/:id', {
    preHandler: [fastify.authenticate, requireRole(RBAC.SYSTEM.MANAGE_USERS)],
    handler: controller.deleteUser.bind(controller),
  });
}
