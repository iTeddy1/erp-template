import { ProjectRepository } from "./project.repository.js";
import { ConflictError, NotFoundError, ValidationError } from "../../common/exceptions/app-error.js";
import { MSG } from "../../common/constants/messages.vi.js";
import { PROJECT_PHASES } from "../../common/constants/project-phases.constant.js";
import type { CreateProjectDto, UpdateProjectDto, GetProjectsQueryDto } from "./dtos/project.dto.js";
import type { CreatePhaseDto, UpdatePhaseDto } from "./dtos/project-phase.dto.js";
import type { ProjectResponse, ProjectPhaseResponse } from "./dtos/project.response.js";
import { Prisma } from "@prisma/client";

export class ProjectService {
  constructor(private repository: ProjectRepository) {}

  /**
   * Transform Prisma Decimal to number for JSON responses
   */
  private transformProject(project: any, includeStats = false): ProjectResponse | null {
    if (!project) return null;

    const result: any = {
      ...project,
      totalValue: project.totalValue ? Number(project.totalValue) : null,
    };

    // Calculate statistics if payment requests are included
    if (includeStats && project.paymentRequests) {
      const totalApprovedPaymentAmount = project.paymentRequests
        .filter((pr: any) => pr.status === "APPROVED")
        .reduce((sum: number, pr: any) => sum + (pr.amount ? Number(pr.amount) : 0), 0);

      result.stats = {
        totalApprovedPaymentAmount,
      };

      // Remove paymentRequests from response (only stats needed)
      delete result.paymentRequests;
    }

    return result;
  }

  /**
   * Transform array of projects
   */
  private transformProjects(projects: any[]): ProjectResponse[] {
    return projects.map(p => this.transformProject(p)!);
  }

  /**
   * Get all projects
   */
  async getProjects(query: GetProjectsQueryDto) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;
    const includePhases = query.includePhases === "true";

    const { projects, total } = await this.repository.findAll({
      page,
      limit,
      search: query.search,
      status: query.status,
      includePhases,
    });

    return {
      data: this.transformProjects(projects),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get project by ID
   */
  async getProjectById(id: string, includePhases = false): Promise<ProjectResponse> {
    const project = await this.repository.findById(id, includePhases);

    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Include stats for detail view (payment requests are fetched in repository)
    return this.transformProject(project, true)!;
  }

  /**
   * Create new project
   * Automatically creates 4 standard construction phases using transaction
   */
  async createProject(data: CreateProjectDto): Promise<ProjectResponse> {
    // Check if code already exists
    const exists = await this.repository.existsByCode(data.code);
    if (exists) {
      throw new ConflictError(MSG.PROJECT.EXIST_CODE);
    }

    // Transform dates if provided
    const projectData = {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    };

    // Use transaction to create project with 4 standard phases atomically
    const prisma = this.repository.getPrisma();

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      // 1. Create the project
      const project = await tx.project.create({
        data: {
          ...projectData,
          totalValue: projectData.totalValue ? projectData.totalValue : undefined,
        },
      });

      // 2. Create 4 standard construction phases with unique codes per project
      const phasesData = PROJECT_PHASES.map(phase => ({
        projectId: project.id,
        code: phase.code, // Ensure uniqueness: DA001-P1_PREPARATION
        name: phase.name,
      }));

      await tx.projectPhase.createMany({
        data: phasesData,
      });

      // 3. Return project (phases will be fetched separately if needed)
      return project;
    });

    return this.transformProject(result)!;
  }

  /**
   * Update project
   */
  async updateProject(id: string, data: UpdateProjectDto): Promise<ProjectResponse> {
    // Check if project exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Check code uniqueness if code is being updated
    if (data.code && data.code !== existing.code) {
      const codeExists = await this.repository.existsByCode(data.code, id);
      if (codeExists) {
        throw new ConflictError(MSG.PROJECT.EXIST_CODE);
      }
    }

    // Date validation: If updating dates, check validity
    // We need to consider both existing dates and new dates
    const startDate = data.startDate ? new Date(data.startDate) : existing.startDate;
    const endDate = data.endDate ? new Date(data.endDate) : existing.endDate;

    if (startDate && endDate && endDate < startDate) {
      throw new ValidationError(MSG.PROJECT.INVALID_DATE);
    }

    // Transform dates if provided
    const updateData = {
      ...data,
      startDate: data.startDate ? new Date(data.startDate) : undefined,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    };

    const project = await this.repository.update(id, updateData);
    return this.transformProject(project)!;
  }

  /**
   * Delete project
   */
  async deleteProject(id: string) {
    // Check if project exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    await this.repository.delete(id);
  }

  /**
   * Get all phases
   */
  async getAllPhases(): Promise<ProjectPhaseResponse[]> {
    return this.repository.findAllPhases();
  }

  /**
   * Get phase by ID
   */
  async getPhaseById(phaseId: string): Promise<ProjectPhaseResponse> {
    const phase = await this.repository.findPhaseById(phaseId);

    if (!phase) {
      throw new NotFoundError(MSG.PHASE.NOT_FOUND);
    }

    return phase;
  }

  /**
   * Create new phase
   */
  async createPhase(projectId: string, data: CreatePhaseDto): Promise<ProjectPhaseResponse> {
    // Verify project exists
    const project = await this.repository.findById(projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    return this.repository.createPhase({ ...data, projectId });
  }

  /**
   * Update phase
   */
  async updatePhase(projectId: string, phaseId: string, data: UpdatePhaseDto): Promise<ProjectPhaseResponse> {
    // Verify project exists
    const project = await this.repository.findById(projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify phase exists
    const phase = await this.repository.findPhaseById(phaseId);
    if (!phase) {
      throw new NotFoundError(MSG.PHASE.NOT_FOUND);
    }

    return this.repository.updatePhase(phaseId, data);
  }

  /**
   * Delete phase
   */
  async deletePhase(projectId: string, phaseId: string) {
    // Verify project exists
    const project = await this.repository.findById(projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify phase exists
    const phase = await this.repository.findPhaseById(phaseId);
    if (!phase) {
      throw new NotFoundError(MSG.PHASE.NOT_FOUND);
    }

    await this.repository.deletePhase(phaseId);
  }
}
