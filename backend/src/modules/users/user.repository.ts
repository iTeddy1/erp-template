import { PrismaClient, User, UserRole } from "@prisma/client";

/**
 * User Repository - Database operations only
 */
export class UserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find all users with pagination and optional filters
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    search?: string;
    role?: UserRole;
  }): Promise<{ users: User[]; total: number }> {
    const { skip = 0, take = 10, search, role } = params;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
      ];
    }

    // Role filter
    if (role) {
      where.role = role;
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Create new user
   */
  async create(data: {
    name: string;
    email: string;
    password: string;
    role?: UserRole;
    department?: string | null;
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role || UserRole.STAFF,
        department: data.department,
      },
    });
  }

  /**
   * Update user by ID
   */
  async update(
    id: string,
    data: {
      name?: string;
      email?: string;
      password?: string;
      role?: UserRole;
      department?: string | null;
    },
  ): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete user by ID
   */
  async delete(id: string): Promise<User> {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  /**
   * Check if email exists (excluding a specific ID)
   */
  async existsByEmail(email: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.user.count({
      where: {
        email,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    return count > 0;
  }
}
