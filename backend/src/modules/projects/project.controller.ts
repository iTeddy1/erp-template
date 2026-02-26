import { FastifyRequest, FastifyReply } from "fastify";
import { ProjectService } from "./project.service.js";
import { MSG } from "../../common/constants/messages.vi.js";
import { createProjectSchema, updateProjectSchema, getProjectsQuerySchema } from "./dtos/project.dto.js";
import { createPhaseSchema, updatePhaseSchema } from "./dtos/project-phase.dto.js";

export class ProjectController {
  constructor(private service: ProjectService) {}
  /**
   * GET /projects - Get all projects with pagination
   */
  getProjects = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getProjectsQuerySchema.parse(request.query);
    const result = await this.service.getProjects(query);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: result.data,
      pagination: result.pagination,
    });
  };

  /**
   * GET /projects/:id - Get project by ID
   */
  getProjectById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const query = request.query as { includePhases?: string };
    const includePhases = query.includePhases === "true";

    const project = await this.service.getProjectById(id, includePhases);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: project,
    });
  };

  /**
   * POST /projects - Create new project
   */
  createProject = async (request: FastifyRequest, reply: FastifyReply) => {
    const data = createProjectSchema.parse(request.body);
    const project = await this.service.createProject(data);

    return reply.status(201).send({
      success: true,
      message: MSG.PROJECT.CREATED,
      data: project,
    });
  };

  /**
   * PATCH /projects/:id - Update project
   */
  updateProject = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const data = updateProjectSchema.parse(request.body);

    const project = await this.service.updateProject(id, data);

    return reply.status(200).send({
      success: true,
      message: MSG.PROJECT.UPDATED,
      data: project,
    });
  };

  /**
   * DELETE /projects/:id - Delete project
   */
  deleteProject = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    await this.service.deleteProject(id);

    return reply.status(200).send({
      success: true,
      message: MSG.PROJECT.DELETED,
    });
  };

  /**
   * GET /phases - Get all phases
   */
  getAllPhases = async (request: FastifyRequest, reply: FastifyReply) => {
    const phases = await this.service.getAllPhases();

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: phases,
    });
  };

  /**
   * POST /projects/:projectId/phases - Create phase for project
   */
  createPhase = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const data = createPhaseSchema.parse(request.body);

    const phase = await this.service.createPhase(projectId, data);

    return reply.status(201).send({
      success: true,
      message: MSG.PHASE.CREATED,
      data: phase,
    });
  };

  /**
   * PATCH /projects/:projectId/phases/:phaseId - Update phase
   */
  updatePhase = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, phaseId } = request.params as { projectId: string; phaseId: string };
    const data = updatePhaseSchema.parse(request.body);

    const phase = await this.service.updatePhase(projectId, phaseId, data);

    return reply.status(200).send({
      success: true,
      message: MSG.PHASE.UPDATED,
      data: phase,
    });
  };

  /**
   * DELETE /projects/:projectId/phases/:phaseId - Delete phase
   */
  deletePhase = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, phaseId } = request.params as { projectId: string; phaseId: string };

    await this.service.deletePhase(projectId, phaseId);

    return reply.status(200).send({
      success: true,
      message: MSG.PHASE.DELETED,
    });
  };
}
