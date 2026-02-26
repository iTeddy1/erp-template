import { FastifyRequest, FastifyReply } from "fastify";
import { UserService } from "./user.service.js";
import {
  CreateUserDto,
  UpdateUserDto,
  GetUsersQueryDto,
  createUserSchema,
  updateUserSchema,
  getUsersQuerySchema,
} from "./dtos/user.dto.js";
import { MSG } from "@/common/constants/messages.vi.js";

/**
 * User Controller - HTTP request/response handling
 */
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * GET /users - Get all users
   */
  async getUsers(request: FastifyRequest<{ Querystring: GetUsersQueryDto }>, reply: FastifyReply) {
    try {
      const query = getUsersQuerySchema.parse(request.query);
      const result = await this.userService.getUsers(query);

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
   * GET /users/:id - Get user by ID
   */
  async getUserById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const user = await this.userService.getUserById(id);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: user,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * POST /users - Create new user
   */
  async createUser(request: FastifyRequest<{ Body: CreateUserDto }>, reply: FastifyReply) {
    try {
      const dto = createUserSchema.parse(request.body);
      const user = await this.userService.createUser(dto);

      return reply.status(201).send({
        success: true,
        message: MSG.USER.CREATED,
        data: user,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * PATCH /users/:id - Update user
   */
  async updateUser(request: FastifyRequest<{ Params: { id: string }; Body: UpdateUserDto }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const dto = updateUserSchema.parse(request.body);
      const user = await this.userService.updateUser(id, dto);

      return reply.status(200).send({
        success: true,
        message: MSG.USER.UPDATED,
        data: user,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * DELETE /users/:id - Delete user
   */
  async deleteUser(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      await this.userService.deleteUser(id);

      return reply.status(200).send({
        success: true,
        message: MSG.USER.DELETED,
      });
    } catch (error) {
      throw error;
    }
  }
}
