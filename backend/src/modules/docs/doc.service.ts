import { DocRepository } from "./doc.repository.js";
import { NotFoundError, ValidationError } from "../../common/exceptions/app-error.js";
import { MSG } from "../../common/constants/messages.vi.js";
import type {
  CreateStandardDocDto,
  UpdateStandardDocDto,
  UpdateProjectDocDto,
  GenerateDocDto,
  CreateProjectDocDto,
  ReorderProjectDocsDto,
} from "./dtos/doc.dto.js";
import type { ProjectDocTreeItem, ExportExcelResult } from "./dtos/doc.response.js";
import * as fs from "fs";
import * as path from "path";
import ExcelJS from "exceljs";

// Note: docxtemplater would be imported here when installed
// import Docxtemplater from "docxtemplater";
// import PizZip from "pizzip";

/**
 * Document Service - Business Logic Layer
 * Handles document management, template generation, and Excel export
 */

export class DocService {
  constructor(private repository: DocRepository) {}

  // ===========================
  // STANDARD DOC OPERATIONS
  // ===========================

  /**
   * Get all standard docs (master data tree)
   */
  async getStandardDocs() {
    return this.repository.findAllStandardDocs();
  }

  /**
   * Get standard doc by ID
   */
  async getStandardDocById(id: string) {
    const doc = await this.repository.findStandardDocById(id);
    if (!doc) {
      throw new NotFoundError("Không tìm thấy tài liệu chuẩn");
    }
    return doc;
  }

  /**
   * Create standard doc
   */
  async createStandardDoc(data: CreateStandardDocDto) {
    // Check if excelRow already exists
    const existing = await this.repository.findStandardDocByExcelRow(data.excelRow);
    if (existing) {
      throw new ValidationError("Số thứ tự dòng Excel đã tồn tại");
    }

    return this.repository.createStandardDoc(data);
  }

  /**
   * Update standard doc
   */
  async updateStandardDoc(id: string, data: UpdateStandardDocDto) {
    await this.getStandardDocById(id); // Verify exists

    if (data.excelRow) {
      const existing = await this.repository.findStandardDocByExcelRow(data.excelRow);
      if (existing && existing.id !== id) {
        throw new ValidationError("Số thứ tự dòng Excel đã tồn tại");
      }
    }

    return this.repository.updateStandardDoc(id, data);
  }

  // ===========================
  // PROJECT DOC OPERATIONS
  // ===========================

  /**
   * Get all project docs for a project (tree view)
   */
  async getProjectDocs(projectId: string): Promise<ProjectDocTreeItem[]> {
    // Verify project exists
    const projectExists = await this.repository.projectExists(projectId);
    if (!projectExists) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    const docs = await this.repository.findProjectDocs(projectId, true);
    return docs as ProjectDocTreeItem[];
  }

  /**
   * Get project doc by ID
   */
  async getProjectDocById(projectId: string, docId: string) {
    const doc = await this.repository.findProjectDocById(docId, true);

    if (!doc || doc.projectId !== projectId) {
      throw new NotFoundError("Không tìm thấy tài liệu dự án");
    }

    return doc;
  }

  /**
   * Initialize project docs from all standard docs
   * Called when project is created or manually via endpoint
   * COPIES data from StandardDoc to create independent ProjectStandardDoc records
   */
  async initializeProjectDocs(projectId: string): Promise<{ created: number; skipped: number }> {
    // Verify project exists
    const projectExists = await this.repository.projectExists(projectId);
    if (!projectExists) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Get all standard docs
    const standardDocs = await this.repository.findAllStandardDocs();
    if (standardDocs.length === 0) {
      return { created: 0, skipped: 0 };
    }

    // Get existing project docs count
    const existingCount = await this.repository.countProjectDocs(projectId);

    // Create project docs by COPYING fields from standard docs
    const createData = standardDocs.map((sd: any) => ({
      projectId,
      standardDocId: sd.id,
      content: sd.content,
      displayOrder: sd.displayOrder,
      isPhaseHeader: sd.isPhaseHeader,
      phaseLabel: sd.phaseLabel,
      sortOrder: sd.excelRow, // Use excelRow as sortOrder
      templateUrl: sd.templateUrl,
    }));

    const result = await this.repository.createManyProjectDocs(createData);

    return {
      created: result.count,
      skipped: existingCount,
    };
  }

  /**
   * Update project doc metadata (supports all flexible fields)
   */
  async updateProjectDoc(projectId: string, docId: string, data: UpdateProjectDocDto) {
    const doc = await this.repository.findProjectDocById(docId, false);

    if (!doc || doc.projectId !== projectId) {
      throw new NotFoundError("Không tìm thấy tài liệu dự án");
    }

    // Transform signedDate if provided
    const updateData: any = { ...data };
    if (data.signedDate) {
      updateData.signedDate = new Date(data.signedDate);
    } else if (data.signedDate === null) {
      updateData.signedDate = null;
    }

    return this.repository.updateProjectDoc(docId, updateData);
  }

  /**
   * Create a new project doc row (flexible - can be custom or blank)
   */
  async createProjectDoc(projectId: string, data: CreateProjectDocDto) {
    // Verify project exists
    const projectExists = await this.repository.projectExists(projectId);
    if (!projectExists) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Get max sortOrder for appending
    const maxSortOrder = await this.repository.getMaxSortOrder(projectId);

    return this.repository.createProjectDoc({
      projectId,
      standardDocId: null, // Custom row, not linked to master
      content: data.content || "",
      displayOrder: data.displayOrder || "",
      isPhaseHeader: data.isPhaseHeader || false,
      phaseLabel: data.phaseLabel || null,
      sortOrder: data.sortOrder ?? maxSortOrder + 1,
      templateUrl: null,
    });
  }

  /**
   * Delete a project doc row (can delete any row including those from master)
   */
  async deleteProjectDoc(projectId: string, docId: string) {
    const doc = await this.repository.findProjectDocById(docId, false);

    if (!doc || doc.projectId !== projectId) {
      throw new NotFoundError("Không tìm thấy tài liệu dự án");
    }

    return this.repository.deleteProjectDoc(docId);
  }

  /**
   * Bulk delete project docs
   */
  async bulkDeleteProjectDocs(projectId: string, docIds: string[]): Promise<{ deleted: number }> {
    // Verify project exists
    const projectExists = await this.repository.projectExists(projectId);
    if (!projectExists) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify all docIds belong to this project
    const docs = await this.repository.findProjectDocsByIds(docIds);
    const invalidDocs = docs.filter((doc: any) => doc.projectId !== projectId);
    if (invalidDocs.length > 0) {
      throw new ValidationError("Một số tài liệu không thuộc dự án này");
    }

    const deletedCount = await this.repository.bulkDeleteProjectDocs(docIds);
    return { deleted: deletedCount };
  }

  /**
   * Reorder project docs
   */
  async reorderProjectDocs(projectId: string, data: ReorderProjectDocsDto) {
    // Verify project exists
    const projectExists = await this.repository.projectExists(projectId);
    if (!projectExists) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Validate all doc IDs belong to this project
    const existingDocs = await this.repository.findProjectDocs(projectId, false);
    const existingIds = new Set(existingDocs.map((d: { id: string }) => d.id));

    for (const item of data.items) {
      if (!existingIds.has(item.id)) {
        throw new ValidationError(`Tài liệu với ID ${item.id} không thuộc dự án này`);
      }
    }

    await this.repository.reorderProjectDocs(projectId, data.items);

    return { success: true, reordered: data.items.length };
  }

  /**
   * Upload custom template for a project doc row
   */
  async uploadTemplate(
    projectId: string,
    docId: string,
    file: any,
  ): Promise<{ templateUrl: string }> {
    const doc = await this.repository.findProjectDocById(docId, false);

    if (!doc || doc.projectId !== projectId) {
      throw new NotFoundError("Không tìm thấy tài liệu dự án");
    }

    // Validate file type
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
    ];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new ValidationError("Chỉ chấp nhận file .doc hoặc .docx");
    }

    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), "uploads", "project-templates", projectId);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Generate filename
    const timestamp = Date.now();
    const ext = path.extname(file.filename) || ".docx";
    const filename = `template_${docId}_${timestamp}${ext}`;
    const filePath = path.join(uploadsDir, filename);

    // Save file
    const buffer = await file.toBuffer();
    fs.writeFileSync(filePath, buffer);

    // Update doc with template URL
    const templateUrl = `uploads/project-templates/${projectId}/${filename}`;
    await this.repository.updateProjectDoc(docId, { templateUrl });

    return { templateUrl };
  }

  /**
   * Generate Word document from template
   * Function 2: Template Engine
   * Uses ProjectStandardDoc.templateUrl as the source template
   */
  async generateDocument(
    projectId: string,
    docId: string,
    data: GenerateDocDto = {},
  ): Promise<{ generatedDocUrl: string }> {
    // Get project doc with standard doc
    const projectDoc = await this.repository.findProjectDocById(docId, true);

    if (!projectDoc || projectDoc.projectId !== projectId) {
      throw new NotFoundError("Không tìm thấy tài liệu dự án");
    }

    // Use project doc's templateUrl first, fallback to standardDoc templateUrl
    const templateUrl = (projectDoc as any).templateUrl || (projectDoc as any).standardDoc?.templateUrl;
    
    if (!templateUrl) {
      throw new ValidationError("Tài liệu này không có mẫu (template) để tạo");
    }

    // Get project details for template variables
    const project = await this.repository.getProjectWithDetails(projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Build template variables
    const templateVars = this.buildTemplateVariables(
      project,
      projectDoc,
      data.variables as Record<string, string> | undefined,
    );

    // Generate document using docxtemplater
    const generatedDocUrl = await this.generateWordDocument(templateUrl, templateVars, projectId, docId);

    // Update project doc with generated file URL
    await this.repository.updateProjectDoc(docId, { generatedDocUrl });

    return { generatedDocUrl };
  }

  /**
   * Build template variables from project data
   */
  private buildTemplateVariables(
    project: any,
    projectDoc: any,
    customVars?: Record<string, string>,
  ): Record<string, string> {
    const investor = project.investor;

    const vars: Record<string, string> = {
      // Project variables
      PROJECT_CODE: project.code || "",
      PROJECT_NAME: project.name || "",
      PROJECT_VALUE: project.totalValue?.toString() || "",
      PROJECT_START_DATE: project.startDate ? new Date(project.startDate).toLocaleDateString("vi-VN") : "",
      PROJECT_END_DATE: project.endDate ? new Date(project.endDate).toLocaleDateString("vi-VN") : "",
      PROJECT_STATUS: project.status || "",

      // Investor variables
      INVESTOR_NAME: investor?.name || "",
      INVESTOR_TAX_CODE: investor?.taxCode || "",
      INVESTOR_ADDRESS: investor?.address || "",
      INVESTOR_REP: investor?.representativeName || "",
      INVESTOR_REP_POSITION: investor?.representativePosition || "",

      // Document metadata
      DOC_NUMBER: projectDoc.docNumber || "",
      DOC_SIGNED_DATE: projectDoc.signedDate ? new Date(projectDoc.signedDate).toLocaleDateString("vi-VN") : "",
      DOC_SIGNER: projectDoc.signer || "",

      // Date placeholders
      CURRENT_DATE: new Date().toLocaleDateString("vi-VN"),
      CURRENT_DAY: new Date().getDate().toString(),
      CURRENT_MONTH: (new Date().getMonth() + 1).toString(),
      CURRENT_YEAR: new Date().getFullYear().toString(),
    };

    // Merge custom variables
    if (customVars) {
      Object.assign(vars, customVars);
    }

    return vars;
  }

  /**
   * Generate Word document from template
   * Using docxtemplater (placeholder implementation)
   */
  private async generateWordDocument(
    templateUrl: string,
    variables: Record<string, string>,
    projectId: string,
    docId: string,
  ): Promise<string> {
    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), "uploads", "generated-docs", projectId);
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Template path (relative to uploads/templates)
    const templatePath = path.join(process.cwd(), "uploads", templateUrl);
    console.log(templatePath);
    // Check if template exists
    if (!fs.existsSync(templatePath)) {
      throw new ValidationError(`Không tìm thấy file template: ${templateUrl}`);
    }

    // Generate output filename
    const timestamp = Date.now();
    const outputFilename = `doc_${docId}_${timestamp}.docx`;
    const outputPath = path.join(uploadsDir, outputFilename);

    try {
      // Read template file
      const content = fs.readFileSync(templatePath, "binary");

      // Using docxtemplater (dynamic import)
      const PizZip = (await import("pizzip")).default;
      const Docxtemplater = (await import("docxtemplater")).default;

      const zip = new PizZip(content);
      const doc = new Docxtemplater(zip, {
        paragraphLoop: true,
        linebreaks: true,
        delimiters: { start: "{{", end: "}}" },
      });

      // Set template variables
      doc.setData(variables);

      // Render document
      doc.render();

      // Generate buffer
      const buffer = doc.getZip().generate({
        type: "nodebuffer",
        compression: "DEFLATE",
      });

      // Write to file
      fs.writeFileSync(outputPath, buffer);

      // Return relative URL
      return `/uploads/generated-docs/${projectId}/${outputFilename}`;
    } catch (error: any) {
      console.error("Error generating document:", error);
      throw new ValidationError(`Lỗi khi tạo tài liệu: ${error.message}`);
    }
  }

  /**
   * Export Excel file with all project documents
   * Function 2: Excel Export with hyperlinks and project header
   */
  async exportExcel(projectId: string): Promise<ExportExcelResult> {
    // Verify project exists and get details with investor
    const project = await this.repository.getProjectWithDetails(projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Get all project docs
    const projectDocs = await this.repository.findProjectDocs(projectId, true);

    // Create Excel workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "TVE Management System";
    workbook.created = new Date();

    const sheet = workbook.addWorksheet("Hồ sơ dự án", {
      pageSetup: {
        paperSize: 9, // A4
        orientation: "landscape",
        fitToPage: true,
      },
    });

    // Setup columns with proper widths
    sheet.columns = [
      { key: "stt", width: 10 },
      { key: "content", width: 32 },
      { key: "docNumber", width: 38 },
      { key: "signedDate", width: 22 },
      { key: "signer", width: 30 },
      { key: "document", width: 20 },
    ];

    // =====================================================
    // PART A: PROJECT HEADER (Rows 1-7)
    // =====================================================
    const investor = (project as any).investor;

    //! align left all header project
    // Row 1: Title - "MỤC LỤC HỒ SƠ"
    sheet.mergeCells("A1:F1");
    const titleCell = sheet.getCell("A1");
    titleCell.value = "MỤC LỤC HỒ SƠ";
    titleCell.font = { bold: true, size: 13 };
    titleCell.alignment = { horizontal: "center", vertical: "middle" };
    // sheet.getRow(1).height = 30;

    // Row 2: Project Name
    sheet.mergeCells("A2:F2");
    const projectNameCell = sheet.getCell("A2");
    projectNameCell.value = `Công trình: ${project.name}`;
    projectNameCell.font = { bold: true, size: 13 };
    projectNameCell.alignment = { horizontal: "center", vertical: "middle" };

    // Row 3: Investor Name
    const investorNameCell = sheet.getCell("A3");
    investorNameCell.value = `Chủ đầu tư: ${investor?.name || ""}`;
    investorNameCell.font = { size: 13 };
    investorNameCell.alignment = { horizontal: "center", vertical: "middle" };

    // Row 4: Representative Info (split into two parts)
    const repNameCell = sheet.getCell("A4");
    repNameCell.value = `${investor?.representativePosition || ""}: ${investor?.representativeName || ""}`;
    repNameCell.font = { size: 13 };

    const repPositionCell = sheet.getCell("C4");
    repPositionCell.value = `Chức vụ: ${investor?.representativePosition || ""}`;
    repPositionCell.font = { size: 13 };

    // Row 5: Address
    const addressCell = sheet.getCell("A5");
    addressCell.value = `Địa chỉ: ${investor?.address || ""}`;
    addressCell.font = { size: 13 };
    const phoneCell = sheet.getCell("E5");
    phoneCell.value = `Điện thoại: `;

    // Row 6: Bank Account
    const bankAccountCell = sheet.getCell("A6");
    bankAccountCell.value = `Số tài khoản: ${investor?.accounts[0]?.accountNumber || ""} tại ${
      investor?.accounts[0]?.bankName || ""
    }`;

    const faxCell = sheet.getCell("E6");
    faxCell.value = `Fax: `;

    // Row 7: Tax Code
    const taxCodeCell = sheet.getCell("A7");
    taxCodeCell.value = `Mã số thuế: ${investor?.taxCode || ""}`;
    taxCodeCell.font = { size: 13 };

    // Row 7: Empty separator
    sheet.getRow(8).height = 30;

    // =====================================================
    // PART B: DATA TABLE (Row 8+)
    // =====================================================

    // Row 8: Table Header
    const headerRowNum = 9;
    const headerRow = sheet.getRow(headerRowNum);
    headerRow.values = ["STT", "LOẠI VĂN BẢN", "SỐ VB", "NGÀY KÝ", "NGƯỜI KÝ", "TÀI LIỆU"];
    headerRow.font = { bold: true };
    headerRow.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE0E0E0" },
    };
    headerRow.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    headerRow.height = 33;

    // Add borders to header
    headerRow.eachCell(cell => {
      cell.border = {
        top: { style: "thin" },
        left: { style: "thin" },
        bottom: { style: "thin" },
        right: { style: "thin" },
      };
    });

    // Data rows starting from row 9
    let rowIndex = headerRowNum + 1;

    // Sort by phaseLabel: unphased first, then by sortOrder
    const unPhasedDocs = projectDocs.filter((doc: any) => doc.phaseLabel === null);
    const phasedDocs = projectDocs.filter((doc: any) => doc.phaseLabel !== null);
    const sortedProjectDocs = [...unPhasedDocs, ...phasedDocs];

    for (const doc of sortedProjectDocs) {
      const row = sheet.getRow(rowIndex);

      // Use project doc's own fields (displayOrder, content, isPhaseHeader)
      const sttValue: string = (doc as any).displayOrder || "*";

      // If it's a phase header, style differently
      if ((doc as any).isPhaseHeader) {
        row.values = [sttValue, (doc as any).content || "", "", "", "", ""];
        row.font = { bold: true };
        row.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFF0CC" },
        };
      } else {
        row.values = [
          sttValue,
          (doc as any).content || "",
          doc.docNumber || "",
          doc.signedDate ? new Date(doc.signedDate).toLocaleDateString("vi-VN") : "",
          doc.signer || "",
          "", // Document link will be added below
        ];

        // Add hyperlink to document column if generatedDocUrl exists
        if (doc.generatedDocUrl) {
          const docCell = row.getCell(6);
          const baseUrl = process.env.BASE_URL || "http://localhost:3001";
          docCell.value = {
            text: "📄 Xem tài liệu",
            hyperlink: `${baseUrl}${doc.generatedDocUrl}`,
            tooltip: "Nhấn để tải file Word soạn thảo",
          };
          docCell.font = { color: { argb: "FF0066CC" }, underline: true };
        }
      }

      // Add borders to all data cells
      row.eachCell(cell => {
        cell.border = {
          top: { style: "thin" },
          left: { style: "thin" },
          bottom: { style: "thin" },
          right: { style: "thin" },
        };
        // cell.alignment.wrapText = true;
      });

      // Center STT column
      row.getCell(1).alignment = { horizontal: "center", vertical: "middle" };

      rowIndex++;
    }

    // Generate buffer
    const buffer = await workbook.xlsx.writeBuffer();

    // Generate filename
    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `HoSo_${project.code}_${timestamp}.xlsx`;

    return {
      filename,
      buffer: Buffer.from(buffer),
    };
  }
}
