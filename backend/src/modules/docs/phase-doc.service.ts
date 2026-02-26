import { PrismaClient } from "@prisma/client";
import { NotFoundError, ValidationError } from "../../common/exceptions/app-error.js";
import { MSG } from "../../common/constants/messages.vi.js";
import * as fs from "fs/promises";
import * as path from "path";
import { MultipartFile } from "@fastify/multipart";
import type { CreatePhaseDocDto, UpdatePhaseDocDto, PhaseDocResponse } from "./dtos/phase-doc.dto.js";

/**
 * Phase Document Service - Business Logic Layer
 * Handles ProjectPhaseDoc CRUD operations with file upload support
 */

export class PhaseDocService {
  private readonly uploadDir = "uploads/phase-docs";

  constructor(private prisma: PrismaClient) {}

  /**
   * Detect file type from MIME type
   */
  private getFileType(mimeType: string): string {
    if (mimeType.includes("pdf")) return "PDF";
    if (mimeType.includes("image")) return "IMAGE";
    if (
      mimeType.includes("word") ||
      mimeType.includes("msword") ||
      mimeType.includes("officedocument.wordprocessingml")
    ) {
      return "WORD";
    }
    return "OTHER";
  }

  /**
   * Save uploaded file to disk
   */
  private async saveFile(
    file: MultipartFile,
    projectId: string,
    phaseId: string,
  ): Promise<{ filePath: string; fileType: string }> {
    // Create directory structure: uploads/phase-docs/{projectId}/{phaseId}/
    const projectPhaseDir = path.join(this.uploadDir, projectId, phaseId);
    await fs.mkdir(projectPhaseDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedFilename = file.filename.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filename = `${timestamp}-${sanitizedFilename}`;
    const fullPath = path.join(projectPhaseDir, filename);

    // Save file buffer to disk
    const buffer = await file.toBuffer();
    await fs.writeFile(fullPath, buffer);

    // Detect file type from MIME
    const fileType = this.getFileType(file.mimetype);

    // Return relative path for database storage
    const relativePath = path.join(projectId, phaseId, filename);

    return {
      filePath: relativePath,
      fileType,
    };
  }

  /**
   * Delete file from disk
   */
  private async deleteFile(filePath: string): Promise<void> {
    try {
      const fullPath = path.join(this.uploadDir, filePath);
      await fs.unlink(fullPath);
    } catch (error) {
      // Log error but don't throw - file might already be deleted
      console.error("Error deleting file:", error);
    }
  }

  // ===========================
  // CRUD OPERATIONS
  // ===========================

  /**
   * Get all phase docs for a project
   */
  async getPhaseDocsByProject(projectId: string): Promise<PhaseDocResponse[]> {
    // Verify project exists
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    const docs = await this.prisma.projectPhaseDoc.findMany({
      where: { projectId },
      include: {
        phase: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return docs as PhaseDocResponse[];
  }

  /**
   * Get all phase docs for a specific phase
   */
  async getPhaseDocsByPhase(projectId: string, phaseId: string): Promise<PhaseDocResponse[]> {
    // Verify project exists
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify phase exists
    const phase = await this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
    });

    if (!phase) {
      throw new NotFoundError(MSG.PHASE.NOT_FOUND);
    }

    const docs = await this.prisma.projectPhaseDoc.findMany({
      where: {
        projectId,
        phaseId,
      },
      include: {
        phase: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return docs as PhaseDocResponse[];
  }

  /**
   * Get phase doc by ID
   */
  async getPhaseDocById(docId: string): Promise<PhaseDocResponse> {
    const doc = await this.prisma.projectPhaseDoc.findUnique({
      where: { id: docId },
      include: {
        phase: true,
      },
    });

    if (!doc) {
      throw new NotFoundError(MSG.DOCUMENT.NOT_FOUND);
    }

    return doc as PhaseDocResponse;
  }

  /**
   * Create phase doc with file upload
   */
  async createPhaseDoc(
    projectId: string,
    phaseId: string,
    data: CreatePhaseDocDto,
    file: MultipartFile,
  ): Promise<PhaseDocResponse> {
    // Verify project exists
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    console.log(data);

    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify phase exists and belongs to project
    const phase = await this.prisma.projectPhase.findUnique({
      where: { id: phaseId },
    });

    if (!phase) {
      throw new NotFoundError(MSG.PHASE.NOT_FOUND);
    }

    if (phase.projectId !== projectId) {
      throw new ValidationError("Giai đoạn không thuộc dự án này");
    }

    // Save file to disk
    const { filePath, fileType } = await this.saveFile(file, projectId, phaseId);

    // Create database record
    const doc = await this.prisma.projectPhaseDoc.create({
      data: {
        projectId,
        phaseId,
        name: data.name,
        filePath,
        fileType,
        description: data.description,
        status: data.status || "PENDING",
        createdBy: data.createdBy,
      },
      include: {
        phase: true,
      },
    });

    return doc as PhaseDocResponse;
  }

  /**
   * Update phase doc metadata (without file)
   */
  async updatePhaseDoc(docId: string, data: UpdatePhaseDocDto): Promise<PhaseDocResponse> {
    // Verify doc exists
    const existing = await this.prisma.projectPhaseDoc.findUnique({
      where: { id: docId },
    });

    if (!existing) {
      throw new NotFoundError(MSG.DOCUMENT.NOT_FOUND);
    }

    // Update only metadata fields
    const doc = await this.prisma.projectPhaseDoc.update({
      where: { id: docId },
      data: {
        name: data.name,
        description: data.description,
        status: data.status,
      },
      include: {
        phase: true,
      },
    });

    return doc as PhaseDocResponse;
  }
}
