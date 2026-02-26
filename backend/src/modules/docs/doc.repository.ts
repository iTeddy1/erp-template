import { PrismaClient } from "@prisma/client";

/**
 * Document Repository - Database Operations
 * Handles all database queries for StandardDoc and ProjectDoc
 */

export class DocRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get Prisma client for transactions
   */
  getPrisma() {
    return this.prisma;
  }

  // ===========================
  // STANDARD DOC OPERATIONS
  // ===========================

  /**
   * Find all standard docs ordered by excelRow
   */
  async findAllStandardDocs() {
    return this.prisma.standardDoc.findMany({
      orderBy: { excelRow: "asc" },
    });
  }

  /**
   * Find standard doc by ID
   */
  async findStandardDocById(id: string) {
    return this.prisma.standardDoc.findUnique({
      where: { id },
    });
  }

  /**
   * Find standard doc by excelRow
   */
  async findStandardDocByExcelRow(excelRow: number) {
    return this.prisma.standardDoc.findUnique({
      where: { excelRow },
    });
  }

  /**
   * Create standard doc
   */
  async createStandardDoc(data: {
    phaseLabel?: string;
    content: string;
    isPhaseHeader?: boolean;
    excelRow: number;
    templateUrl?: string;
  }) {
    return this.prisma.standardDoc.create({ data });
  }

  /**
   * Update standard doc
   */
  async updateStandardDoc(
    id: string,
    data: {
      phaseLabel?: string;
      content?: string;
      isPhaseHeader?: boolean;
      excelRow?: number;
      templateUrl?: string | null;
    },
  ) {
    return this.prisma.standardDoc.update({
      where: { id },
      data,
    });
  }

  /**
   * Count standard docs
   */
  async countStandardDocs() {
    return this.prisma.standardDoc.count();
  }

  // ===========================
  // PROJECT DOC OPERATIONS
  // ===========================

  /**
   * Find all project docs for a project ordered by sortOrder
   */
  async findProjectDocs(projectId: string, includeStandardDoc = true) {
    return this.prisma.projectStandardDoc.findMany({
      where: { projectId },
      include: {
        standardDoc: includeStandardDoc,
      },
      orderBy: { sortOrder: "asc" },
    });
  }

  /**
   * Find project doc by ID
   */
  async findProjectDocById(id: string, includeStandardDoc = false) {
    return this.prisma.projectStandardDoc.findUnique({
      where: { id },
      include: {
        standardDoc: includeStandardDoc,
        project: {
          include: {
            investor: true,
          },
        },
      },
    });
  }

  /**
   * Find project doc by project ID and standard doc ID
   */
  async findProjectDocByProjectAndStandardDoc(projectId: string, standardDocId: string) {
    return this.prisma.projectStandardDoc.findUnique({
      where: {
        projectId_standardDocId: {
          projectId,
          standardDocId,
        },
      },
    });
  }

  /**
   * Create project doc (flexible - with copied fields from StandardDoc)
   */
  async createProjectDoc(data: {
    projectId: string;
    standardDocId?: string | null;
    content?: string | null;
    displayOrder?: string | null;
    isPhaseHeader?: boolean;
    phaseLabel?: string | null;
    sortOrder?: number;
    templateUrl?: string | null;
  }) {
    return this.prisma.projectStandardDoc.create({
      data,
      include: { standardDoc: true },
    });
  }

  /**
   * Create many project docs (bulk initialization with copied fields)
   */
  async createManyProjectDocs(
    data: Array<{
      projectId: string;
      standardDocId: string;
      content: string;
      displayOrder: string | null;
      isPhaseHeader: boolean;
      phaseLabel: string | null;
      sortOrder: number;
      templateUrl: string | null;
    }>,
  ) {
    return this.prisma.projectStandardDoc.createMany({
      data,
      skipDuplicates: true,
    });
  }

  /**
   * Update project doc (supports all flexible fields)
   */
  async updateProjectDoc(
    id: string,
    data: {
      docNumber?: string | null;
      signedDate?: Date | null;
      signer?: string | null;
      generatedDocUrl?: string | null;
      content?: string | null;
      displayOrder?: string | null;
      isPhaseHeader?: boolean;
      phaseLabel?: string | null;
      templateUrl?: string | null;
    },
  ) {
    return this.prisma.projectStandardDoc.update({
      where: { id },
      data,
      include: { standardDoc: true },
    });
  }

  /**
   * Delete project doc by ID
   */
  async deleteProjectDoc(id: string) {
    return this.prisma.projectStandardDoc.delete({
      where: { id },
    });
  }

  /**
   * Find project docs by IDs
   */
  async findProjectDocsByIds(ids: string[]) {
    return this.prisma.projectStandardDoc.findMany({
      where: { id: { in: ids } },
      select: { id: true, projectId: true },
    });
  }

  /**
   * Bulk delete project docs
   */
  async bulkDeleteProjectDocs(ids: string[]): Promise<number> {
    const result = await this.prisma.projectStandardDoc.deleteMany({
      where: { id: { in: ids } },
    });
    return result.count;
  }

  /**
   * Reorder project docs - update sortOrder for multiple docs
   */
  async reorderProjectDocs(projectId: string, items: Array<{ id: string; sortOrder: number }>) {
    const operations = items.map((item) =>
      this.prisma.projectStandardDoc.update({
        where: { id: item.id },
        data: { sortOrder: item.sortOrder },
      }),
    );
    return this.prisma.$transaction(operations);
  }

  /**
   * Get max sortOrder for a project (for appending new rows)
   */
  async getMaxSortOrder(projectId: string): Promise<number> {
    const result = await this.prisma.projectStandardDoc.aggregate({
      where: { projectId },
      _max: { sortOrder: true },
    });
    return result._max?.sortOrder ?? 0;
  }

  /**
   * Count project docs for a project
   */
  async countProjectDocs(projectId: string) {
    return this.prisma.projectStandardDoc.count({
      where: { projectId },
    });
  }

  /**
   * Delete project docs for a project (cleanup)
   */
  async deleteProjectDocs(projectId: string) {
    return this.prisma.projectStandardDoc.deleteMany({
      where: { projectId },
    });
  }

  /**
   * Check if project exists
   */
  async projectExists(projectId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    });
    return !!project;
  }

  /**
   * Get project with investor for template variables
   */
  async getProjectWithDetails(projectId: string) {
    return this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        investor: {
          include: { accounts: true },
        },
        phases: true,
      },
    });
  }
}
