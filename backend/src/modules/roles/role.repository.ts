import { PrismaClient, Role } from "@prisma/client";

/**
 * Role Repository - Database operations only
 */
export class RoleRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find all roles with pagination
   */
  async findAll(params: { skip?: number; take?: number; search?: string }): Promise<{ roles: Role[]; total: number }> {
    const { skip = 0, take = 10, search } = params;

    const where = search
      ? {
          OR: [
            { code: { contains: search, mode: "insensitive" as const } },
            { name: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {};

    const [roles, total] = await Promise.all([
      this.prisma.role.findMany({
        where,
        skip,
        take,
        orderBy: { name: "asc" },
      }),
      this.prisma.role.count({ where }),
    ]);

    return { roles, total };
  }

  /**
   * Find role by ID
   */
  async findById(id: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { id },
    });
  }

  /**
   * Find role by code
   */
  async findByCode(code: string): Promise<Role | null> {
    return this.prisma.role.findUnique({
      where: { code },
    });
  }

  /**
   * Create new role
   */
  async create(data: { code: string; name: string }): Promise<Role> {
    return this.prisma.role.create({
      data,
    });
  }

  /**
   * Update role by ID
   */
  async update(id: string, data: { code?: string; name?: string }): Promise<Role> {
    return this.prisma.role.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete role by ID
   */
  async delete(id: string): Promise<Role> {
    return this.prisma.role.delete({
      where: { id },
    });
  }

  /**
   * Check if role exists by code (excluding a specific ID)
   */
  async existsByCode(code: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.role.count({
      where: {
        code,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    return count > 0;
  }
}
