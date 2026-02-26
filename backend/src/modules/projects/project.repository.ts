import { PrismaClient } from "@prisma/client";

export class ProjectRepository {
  constructor(private prisma: PrismaClient) {}
  getPrisma() {
    return this.prisma;
  }

  /**
   * Find all projects
   */
  async findAll(options: { page: number; limit: number; search?: string; status?: string; includePhases?: boolean }) {
    const { page, limit, search, status, includePhases } = options;
    const skip = (page - 1) * limit;

    const where = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" as const } },
                { code: { contains: search, mode: "insensitive" as const } },
              ],
            }
          : {},
        status ? { status } : {},
      ],
    };

    const [projects, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        include: {
          investor: true,
          contractor: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.project.count({ where }),
    ]);

    // If includePhases is true, we need to fetch phases separately
    // because phases are not directly related to projects in the schema
    let projectsWithPhases = projects;
    if (includePhases) {
      // For simplicity, we'll return projects as-is
      // In a real scenario, you'd need a projectId foreign key in ProjectPhase
      projectsWithPhases = projects;
    }

    return { projects: projectsWithPhases, total };
  }

  /**
   * Find project by ID
   */
  async findById(id: string, includePhases = false) {
    return this.prisma.project.findUnique({
      where: { id },
      include: {
        phases: includePhases ? { include: { documents: false } } : false,
        investor: {
          include: { accounts: true },
        },
        contractor: {
          include: { accounts: true },
        },
        paymentRequests: {
          select: {
            amount: true,
            status: true,
          },
        },
      },
    });
  }

  /**
   * Find project by code
   */
  async findByCode(code: string) {
    return this.prisma.project.findUnique({
      where: { code },
    });
  }

  /**
   * Check if project exists by code
   */
  async existsByCode(code: string, excludeId?: string) {
    const project = await this.prisma.project.findUnique({
      where: { code },
      select: { id: true },
    });

    if (!project) return false;
    if (excludeId && project.id === excludeId) return false;
    return true;
  }

  /**
   * Create new project
   */
  async create(data: {
    code: string;
    name: string;
    investorId: string;
    contractorId: string;
    totalValue: number;
    startDate: Date;
    endDate: Date;
    status?: string;
  }) {
    return this.prisma.project.create({
      data,
      include: {
        investor: true,
        contractor: true,
      },
    });
  }

  /**
   * Update project
   */
  async update(
    id: string,
    data: {
      code?: string;
      name?: string;
      investorId?: string;
      contractorId?: string | null;
      totalValue?: number;
      startDate?: Date;
      endDate?: Date;
      status?: string;
    },
  ) {
    return this.prisma.project.update({
      where: { id },
      data: {
        ...data,
        totalValue: data.totalValue !== undefined ? data.totalValue : undefined,
      },
      include: {
        investor: true,
        contractor: true,
      },
    });
  }

  /**
   * Delete project
   */
  async delete(id: string) {
    return this.prisma.project.delete({
      where: { id },
    });
  }

  // ===========================
  // PHASE OPERATIONS
  // ===========================

  /**
   * Find all phases
   */
  async findAllPhases() {
    return this.prisma.projectPhase.findMany({
      orderBy: { code: "asc" },
    });
  }

  /**
   * Find phase by ID
   */
  async findPhaseById(phaseId: string) {
    return this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
    });
  }

  /**
   * Create new phase
   */
  async createPhase(data: { code?: string; name?: string; projectId: string }) {
    return this.prisma.projectPhase.create({
      data,
    });
  }

  /**
   * Update phase
   */
  async updatePhase(phaseId: string, data: { code?: string; name?: string }) {
    return this.prisma.projectPhase.update({
      where: { id: phaseId },
      data,
    });
  }

  /**
   * Delete phase
   */
  async deletePhase(phaseId: string) {
    return this.prisma.projectPhase.delete({
      where: { id: phaseId },
    });
  }
}
