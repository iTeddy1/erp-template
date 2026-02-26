import bcrypt from "bcrypt";
import { UserRepository } from "./user.repository.js";
import { CreateUserDto, UpdateUserDto } from "./dtos/user.dto.js";
import { UserResponse } from "./dtos/user.response.js";
import { NotFoundError, ConflictError } from "@/common/exceptions/app-error.js";
import { MSG } from "@/common/constants/messages.vi.js";
import { User, UserRole } from "@prisma/client";

/**
 * User Service - Business logic layer
 */
export class UserService {
  private readonly SALT_ROUNDS = 10;

  constructor(private readonly userRepository: UserRepository) {}

  /**
   * Get all users with pagination
   */
  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: UserRole;
  }): Promise<{ data: UserResponse[]; total: number; page: number; limit: number }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const { users, total } = await this.userRepository.findAll({
      skip,
      take: limit,
      search: params.search,
      role: params.role,
    });

    return {
      data: users.map(this.toResponseDto),
      total,
      page,
      limit,
    };
  }

  /**
   * Get user by ID
   */
  async getUserById(id: string): Promise<UserResponse> {
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new NotFoundError(MSG.USER.NOT_FOUND);
    }

    return this.toResponseDto(user);
  }

  /**
   * Create new user
   */
  async createUser(dto: CreateUserDto): Promise<UserResponse> {
    // Check if email already exists
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictError(MSG.USER.EMAIL_EXISTS);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, this.SALT_ROUNDS);

    // Create user
    const user = await this.userRepository.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      role: dto.role as UserRole,
      department: dto.department,
    });

    return this.toResponseDto(user);
  }

  /**
   * Update user
   */
  async updateUser(id: string, dto: UpdateUserDto): Promise<UserResponse> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundError(MSG.USER.NOT_FOUND);
    }

    // If updating email, check if new email already exists
    if (dto.email) {
      const emailExists = await this.userRepository.existsByEmail(dto.email, id);
      if (emailExists) {
        throw new ConflictError(MSG.USER.EMAIL_EXISTS);
      }
    }

    // Prepare update data
    const updateData: {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      department?: string | null;
    } = {};

    if (dto.name) updateData.name = dto.name;
    if (dto.email) updateData.email = dto.email;
    if (dto.role) updateData.role = dto.role as UserRole;
    if (dto.department !== undefined) updateData.department = dto.department;

    // Hash password if provided
    if (dto.password) {
      updateData.password = await bcrypt.hash(dto.password, this.SALT_ROUNDS);
    }

    // Update user
    const updatedUser = await this.userRepository.update(id, updateData);
    return this.toResponseDto(updatedUser);
  }

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    // Check if user exists
    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundError(MSG.USER.NOT_FOUND);
    }

    await this.userRepository.delete(id);
  }

  /**
   * Convert User entity to Response DTO (exclude password)
   */
  private toResponseDto(user: User): UserResponse {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
