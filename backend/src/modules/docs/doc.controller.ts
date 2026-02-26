import { FastifyRequest, FastifyReply } from "fastify";
import { DocService } from "./doc.service.js";
import { PhaseDocService } from "./phase-doc.service.js";
import { MSG } from "../../common/constants/messages.vi.js";
import {
  createStandardDocSchema,
  updateStandardDocSchema,
  updateProjectDocSchema,
  generateDocSchema,
  createProjectDocSchema,
  reorderProjectDocsSchema,
  bulkDeleteProjectDocsSchema,
} from "./dtos/doc.dto.js";
import { createPhaseDocSchema, updatePhaseDocSchema } from "./dtos/phase-doc.dto.js";

/**
 * Document Controller - HTTP Request Handlers
 * Handles StandardDoc, ProjectDoc, and PhaseDoc endpoints
 */

export class DocController {
  constructor(private service: DocService, private phaseDocService: PhaseDocService) {}

  // ===========================
  // STANDARD DOC HANDLERS
  // ===========================

  /**
   * GET /standard-docs - Get all standard docs (master data)
   */
  getStandardDocs = async (request: FastifyRequest, reply: FastifyReply) => {
    const docs = await this.service.getStandardDocs();

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: docs,
    });
  };

  /**
   * GET /standard-docs/:id - Get standard doc by ID
   */
  getStandardDocById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const doc = await this.service.getStandardDocById(id);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: doc,
    });
  };

  /**
   * POST /standard-docs - Create standard doc
   */
  createStandardDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const data = createStandardDocSchema.parse(request.body);
    const doc = await this.service.createStandardDoc(data);

    return reply.status(201).send({
      success: true,
      message: MSG.SUCCESS.CREATED,
      data: doc,
    });
  };

  /**
   * PATCH /standard-docs/:id - Update standard doc
   */
  updateStandardDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const data = updateStandardDocSchema.parse(request.body);
    const doc = await this.service.updateStandardDoc(id, data);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.UPDATED,
      data: doc,
    });
  };

  // ===========================
  // PROJECT DOC HANDLERS
  // ===========================

  /**
   * GET /projects/:projectId/docs - Get all project docs (tree view)
   */
  getProjectDocs = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const docs = await this.service.getProjectDocs(projectId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: docs,
    });
  };

  /**
   * GET /projects/:projectId/docs/:docId - Get project doc by ID
   */
  getProjectDocById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, docId } = request.params as {
      projectId: string;
      docId: string;
    };
    const doc = await this.service.getProjectDocById(projectId, docId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: doc,
    });
  };

  /**
   * POST /projects/:projectId/init-docs - Initialize project docs from all standard docs
   */
  initializeProjectDocs = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const result = await this.service.initializeProjectDocs(projectId);

    return reply.status(201).send({
      success: true,
      message: `Đã tạo ${result.created} tài liệu dự án`,
      data: result,
    });
  };

  /**
   * PATCH /projects/:projectId/docs/:docId - Update project doc metadata
   */
  updateProjectDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, docId } = request.params as {
      projectId: string;
      docId: string;
    };
    const data = updateProjectDocSchema.parse(request.body);
    const doc = await this.service.updateProjectDoc(projectId, docId, data);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.UPDATED,
      data: doc,
    });
  };

  /**
   * POST /projects/:projectId/docs - Create a new project doc row
   */
  createProjectDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const data = createProjectDocSchema.parse(request.body || {});
    const doc = await this.service.createProjectDoc(projectId, data);

    return reply.status(201).send({
      success: true,
      message: MSG.SUCCESS.CREATED,
      data: doc,
    });
  };

  /**
   * DELETE /projects/:projectId/docs/:docId - Delete a project doc row
   */
  deleteProjectDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, docId } = request.params as {
      projectId: string;
      docId: string;
    };
    await this.service.deleteProjectDoc(projectId, docId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.DELETED,
    });
  };

  /**
   * POST /projects/:projectId/docs/bulk-delete - Bulk delete project docs
   */
  bulkDeleteProjectDocs = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const data = bulkDeleteProjectDocsSchema.parse(request.body);
    const result = await this.service.bulkDeleteProjectDocs(projectId, data.docIds);

    return reply.status(200).send({
      success: true,
      message: `Đã xóa ${result.deleted} tài liệu`,
      data: result,
    });
  };

  /**
   * POST /projects/:projectId/docs/reorder - Reorder project docs
   */
  reorderProjectDocs = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const data = reorderProjectDocsSchema.parse(request.body);
    const result = await this.service.reorderProjectDocs(projectId, data);

    return reply.status(200).send({
      success: true,
      message: `Đã sắp xếp lại ${result.reordered} tài liệu`,
      data: result,
    });
  };

  /**
   * POST /projects/:projectId/docs/:docId/template - Upload custom template
   */
  uploadTemplate = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, docId } = request.params as {
      projectId: string;
      docId: string;
    };

    const file = await request.file();
    if (!file) {
      return reply.status(400).send({
        success: false,
        message: "Vui lòng chọn file template (.docx)",
      });
    }

    const result = await this.service.uploadTemplate(projectId, docId, file);

    return reply.status(200).send({
      success: true,
      message: "Upload template thành công",
      data: result,
    });
  };

  /**
   * POST /projects/:projectId/docs/:docId/generate - Generate Word document from template
   */
  generateDocument = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, docId } = request.params as {
      projectId: string;
      docId: string;
    };
    const data = generateDocSchema.parse(request.body || {});
    const result = await this.service.generateDocument(projectId, docId, data);

    return reply.status(200).send({
      success: true,
      message: "Tạo tài liệu thành công",
      data: result,
    });
  };

  /**
   * GET /projects/:projectId/docs/export-excel - Export Excel file with hyperlinks
   */
  exportExcel = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const result = await this.service.exportExcel(projectId);

    reply.header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    reply.header("Content-Disposition", `attachment; filename="${result.filename}"`);

    return reply.send(result.buffer);
  };

  // ===========================
  // PHASE DOC HANDLERS
  // ===========================

  /**
   * GET /projects/:projectId/phase-docs - Get all phase docs for a project
   */
  getPhaseDocsByProject = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId } = request.params as { projectId: string };
    const docs = await this.phaseDocService.getPhaseDocsByProject(projectId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: docs,
    });
  };

  /**
   * GET /projects/:projectId/phases/:phaseId/docs - Get all phase docs for a specific phase
   */
  getPhaseDocsByPhase = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, phaseId } = request.params as {
      projectId: string;
      phaseId: string;
    };
    const docs = await this.phaseDocService.getPhaseDocsByPhase(projectId, phaseId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: docs,
    });
  };

  /**
   * GET /phase-docs/:docId - Get phase doc by ID
   */
  getPhaseDocById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { docId } = request.params as { docId: string };
    const doc = await this.phaseDocService.getPhaseDocById(docId);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: doc,
    });
  };

  /**
   * POST /projects/:projectId/phases/:phaseId/docs - Create phase doc with file upload
   */
  createPhaseDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { projectId, phaseId } = request.params as {
      projectId: string;
      phaseId: string;
    };

    const { file, name, description, status } = request.body as any;

    if (!file) {
      return reply.status(400).send({
        success: false,
        message: "Vui lòng chọn file tải lên",
      });
    }

    // Parse form fields
    const docData = createPhaseDocSchema.parse({
      name: name.value,
      description: description?.value,
      status: status?.value,
    });

    const doc = await this.phaseDocService.createPhaseDoc(projectId, phaseId, docData, file);

    return reply.status(201).send({
      success: true,
      message: MSG.DOCUMENT.CREATED,
      data: doc,
    });
  };

  /**
   * PATCH /phase-docs/:docId - Update phase doc metadata (without file)
   */
  updatePhaseDoc = async (request: FastifyRequest, reply: FastifyReply) => {
    const { docId } = request.params as { docId: string };
    const data = updatePhaseDocSchema.parse(request.body);

    const doc = await this.phaseDocService.updatePhaseDoc(docId, data);

    return reply.status(200).send({
      success: true,
      message: MSG.DOCUMENT.UPDATED,
      data: doc,
    });
  };
}
