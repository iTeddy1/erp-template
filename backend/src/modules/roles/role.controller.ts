import { FastifyRequest, FastifyReply } from "fastify";
import { RoleService } from "./role.service.js";
import {
  CreateRoleDto,
  UpdateRoleDto,
  GetRolesQueryDto,
  createRoleSchema,
  updateRoleSchema,
  getRolesQuerySchema,
} from "./dtos/role.dto.js";
import { MSG } from "../../common/constants/messages.vi.js";

/**
 * Role Controller - HTTP request/response handling
 */
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  /**
   * GET /roles - Get all roles
   */
  async getRoles(request: FastifyRequest<{ Querystring: GetRolesQueryDto }>, reply: FastifyReply) {
    try {
      const query = getRolesQuerySchema.parse(request.query);
      const result = await this.roleService.getRoles(query);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: result.data,
        pagination: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: Math.ceil(result.total / result.limit),
        },
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * GET /roles/:id - Get role by ID
   */
  async getRoleById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const role = await this.roleService.getRoleById(id);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: role,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * POST /roles - Create new role
   */
  async createRole(request: FastifyRequest<{ Body: CreateRoleDto }>, reply: FastifyReply) {
    try {
      const dto = createRoleSchema.parse(request.body);
      const role = await this.roleService.createRole(dto);

      return reply.status(201).send({
        success: true,
        message: MSG.ROLE.CREATED,
        data: role,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * PATCH /roles/:id - Update role
   */
  async updateRole(request: FastifyRequest<{ Params: { id: string }; Body: UpdateRoleDto }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const dto = updateRoleSchema.parse(request.body);
      const role = await this.roleService.updateRole(id, dto);

      return reply.status(200).send({
        success: true,
        message: MSG.ROLE.UPDATED,
        data: role,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * DELETE /roles/:id - Delete role
   */
  async deleteRole(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      await this.roleService.deleteRole(id);

      return reply.status(200).send({
        success: true,
        message: MSG.ROLE.DELETED,
      });
    } catch (error) {
      throw error;
    }
  }
}
