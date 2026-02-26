import { RoleRepository } from "./role.repository.js";
import { CreateRoleDto, UpdateRoleDto } from "./dtos/role.dto.js";
import { NotFoundError, ConflictError } from "@/common/exceptions/app-error.js";
import { MSG } from "@/common/constants/messages.vi.js";

/**
 * Role Response Interface
 * Note: This module is deprecated since we moved to UserRole enum.
 * Kept for backward compatibility.
 */
interface RoleResponse {
  id: string;
  code: string | null;
  name: string | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Role Service - Business logic layer
 * @deprecated Use UserRole enum instead
 */
export class RoleService {
  constructor(private readonly roleRepository: RoleRepository) {}

  /**
   * Get all roles with pagination
   */
  async getRoles(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<{ data: RoleResponse[]; total: number; page: number; limit: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const { roles, total } = await this.roleRepository.findAll({
      skip,
      take: limit,
      search: params.search,
    });

    return {
      data: roles as RoleResponse[],
      total,
      page,
      limit,
    };
  }

  /**
   * Get role by ID
   */
  async getRoleById(id: string): Promise<RoleResponse> {
    const role = await this.roleRepository.findById(id);

    if (!role) {
      throw new NotFoundError(MSG.ROLE.NOT_FOUND);
    }

    return role as RoleResponse;
  }

  /**
   * Create new role
   */
  async createRole(dto: CreateRoleDto): Promise<RoleResponse> {
    // Check if role code already exists
    const existingRole = await this.roleRepository.findByCode(dto.code);
    if (existingRole) {
      throw new ConflictError(MSG.ROLE.CODE_EXISTS);
    }

    const role = await this.roleRepository.create(dto);
    return role as RoleResponse;
  }

  /**
   * Update role
   */
  async updateRole(id: string, dto: UpdateRoleDto): Promise<RoleResponse> {
    // Check if role exists
    const existingRole = await this.roleRepository.findById(id);
    if (!existingRole) {
      throw new NotFoundError(MSG.ROLE.NOT_FOUND);
    }

    // If updating code, check if new code already exists
    if (dto.code) {
      const codeExists = await this.roleRepository.existsByCode(dto.code, id);
      if (codeExists) {
        throw new ConflictError(MSG.ROLE.CODE_EXISTS);
      }
    }

    const role = await this.roleRepository.update(id, dto);
    return role as RoleResponse;
  }

  /**
   * Delete role
   */
  async deleteRole(id: string): Promise<void> {
    // Check if role exists
    const existingRole = await this.roleRepository.findById(id);
    if (!existingRole) {
      throw new NotFoundError(MSG.ROLE.NOT_FOUND);
    }

    await this.roleRepository.delete(id);
  }
}
