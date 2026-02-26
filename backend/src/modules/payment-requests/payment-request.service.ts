import { PaymentRequestRepository } from "./payment-request.repository.js";
import { NotFoundError, ValidationError, ForbiddenError } from "@/common/exceptions/app-error.js";
import { MSG } from "@/common/constants/messages.vi.js";
import type {
  CreatePaymentRequestDto,
  UpdatePaymentRequestDto,
  GetPaymentRequestsQueryDto,
  UpdateStatusDto,
} from "./dtos/payment-request.dto.js";
import type { PaymentRequestResponse, PaymentRequestStatus } from "./dtos/payment-request.response.js";
import { MultipartFile } from "@fastify/multipart";
import path from "path";
import fs from "fs/promises";
import ExcelJS from "exceljs";
import { numberToVietnamese } from "@/common/utils/numberToVietnamese.helper.js";

interface AuditLogService {
  log(userId: string, action: string, entity: string, entityId: string): Promise<void>;
}

interface CurrentUser {
  id: string;
  role: string;
  name?: string;
  email?: string;
}

// Workflow status order for forward transitions
const STATUS_ORDER: PaymentRequestStatus[] = [
  "DRAFT",
  "SUBMITTED",
  "MANAGER_APPROVED",
  "ACCOUNTANT_APPROVED",
  "DIRECTOR_APPROVED",
  "PAID",
];

// Role-based allowed transitions (non-admin)
const ROLE_TRANSITIONS: Record<string, { from: PaymentRequestStatus; to: PaymentRequestStatus }[]> = {
  STAFF: [
    { from: "DRAFT", to: "SUBMITTED" },
    { from: "REJECTED", to: "SUBMITTED" },
  ],
  MANAGER: [
    { from: "SUBMITTED", to: "MANAGER_APPROVED" },
    { from: "SUBMITTED", to: "REJECTED" },
    { from: "MANAGER_APPROVED", to: "REJECTED" },
  ],
  ACCOUNTANT: [
    { from: "MANAGER_APPROVED", to: "ACCOUNTANT_APPROVED" },
    { from: "MANAGER_APPROVED", to: "REJECTED" },
    { from: "ACCOUNTANT_APPROVED", to: "REJECTED" },
  ],
  DIRECTOR: [
    { from: "ACCOUNTANT_APPROVED", to: "DIRECTOR_APPROVED" },
    { from: "ACCOUNTANT_APPROVED", to: "REJECTED" },
    { from: "DIRECTOR_APPROVED", to: "PAID" },
    { from: "DIRECTOR_APPROVED", to: "REJECTED" },
  ],
};

export class PaymentRequestService {
  private uploadDir: string;
  private templatePath: string;

  constructor(
    private repository: PaymentRequestRepository,
    private projectRepository: any,
    private partnerRepository: any,
    private auditLogService?: AuditLogService,
  ) {
    this.uploadDir = path.join(process.cwd(), "uploads", "payment-requests");
    this.templatePath = path.join(process.cwd(), "uploads", "templates", "ĐNTT 2025.xlsx");
  }

  // ===========================
  // FILE HANDLING
  // ===========================

  /**
   * Save uploaded file to disk
   */
  private async saveFile(
    file: MultipartFile,
    paymentRequestId: string,
  ): Promise<{ fileName: string; filePath: string }> {
    // Create directory structure: uploads/payment-requests/{paymentRequestId}/
    const requestDir = path.join(this.uploadDir, paymentRequestId);
    await fs.mkdir(requestDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const sanitizedFilename = file.filename.replace(/[^a-zA-Z0-9.-]/g, "_");
    const filename = `${timestamp}-${sanitizedFilename}`;
    const fullPath = path.join(requestDir, filename);

    // Save file buffer to disk
    const buffer = await file.toBuffer();
    await fs.writeFile(fullPath, buffer);

    // Return relative path for database storage
    const relativePath = `/uploads/payment-requests/${paymentRequestId}/${filename}`;

    return {
      fileName: file.filename,
      filePath: relativePath,
    };
  }

  /**
   * Delete file from disk
   */
  private async deleteFileFromDisk(filePath: string): Promise<void> {
    try {
      if (filePath && filePath.startsWith("/uploads/payment-requests/")) {
        const fullPath = path.join(process.cwd(), filePath);
        await fs.unlink(fullPath);
      }
    } catch (error) {
      // Log error but don't throw - file might already be deleted
      console.error("Error deleting file:", error);
    }
  }

  /**
   * Format number as Vietnamese currency
   */
  private formatCurrency(n: number): string {
    return new Intl.NumberFormat("vi-VN").format(n) + " VNĐ";
  }

  // ===========================
  // TRANSFORM HELPERS
  // ===========================

  /**
   * Transform Prisma Decimal to number for JSON responses
   */
  private transformPaymentRequest(paymentRequest: any): PaymentRequestResponse | null {
    if (!paymentRequest) return null;

    return {
      ...paymentRequest,
      amount: paymentRequest.amount ? Number(paymentRequest.amount) : null,
      // Transform partner and project if included
      partner: paymentRequest.partner
        ? {
            ...paymentRequest.partner,
          }
        : undefined,
      project: paymentRequest.project
        ? {
            ...paymentRequest.project,
            totalValue: paymentRequest.project.totalValue ? Number(paymentRequest.project.totalValue) : null,
            investor: paymentRequest.project.investor
              ? {
                  ...paymentRequest.project.investor,
                }
              : null,
          }
        : undefined,
      // Transform invoice if included
      invoice: paymentRequest.invoice
        ? {
            ...paymentRequest.invoice,
            amount: paymentRequest.invoice.amount ? Number(paymentRequest.invoice.amount) : null,
            totalAmount: paymentRequest.invoice.totalAmount ? Number(paymentRequest.invoice.totalAmount) : null,
          }
        : undefined,
      // Remove password from creator and approver
      creator: paymentRequest.creator
        ? {
            ...paymentRequest.creator,
            password: undefined,
          }
        : undefined,
      approver: paymentRequest.approver
        ? {
            ...paymentRequest.approver,
            password: undefined,
          }
        : undefined,
      // Transform files
      files: paymentRequest.files || [],
      // Transform logs (workflow history)
      logs: paymentRequest.logs
        ? paymentRequest.logs.map((log: any) => ({
            ...log,
            user: log.user
              ? {
                  ...log.user,
                  password: undefined,
                }
              : null,
          }))
        : [],
    };
  }

  /**
   * Transform array of payment requests
   */
  private transformPaymentRequests(paymentRequests: any[]): PaymentRequestResponse[] {
    return paymentRequests.map(pr => this.transformPaymentRequest(pr)!);
  }

  // ===========================
  // CRUD OPERATIONS
  // ===========================

  /**
   * Get all payment requests with pagination and filters
   */
  async getPaymentRequests(query: GetPaymentRequestsQueryDto) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    const { paymentRequests, total } = await this.repository.findAll({
      page,
      limit,
      projectId: query.projectId,
      status: query.status as PaymentRequestStatus | undefined,
    });

    return {
      data: this.transformPaymentRequests(paymentRequests),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get payment request by ID
   */
  async getPaymentRequestById(id: string): Promise<PaymentRequestResponse> {
    const paymentRequest = await this.repository.findById(id);

    if (!paymentRequest) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    return this.transformPaymentRequest(paymentRequest)!;
  }

  /**
   * Create new payment request with optional file attachments
   * @param data - Payment request data (without createdBy, taken from userId)
   * @param files - Array of uploaded files
   * @param userId - User ID from JWT session (auto-set as createdBy)
   */
  async createPaymentRequest(
    data: CreatePaymentRequestDto,
    files: MultipartFile[],
    userId?: string,
  ): Promise<PaymentRequestResponse> {
    // Verify project exists
    const project = await this.projectRepository.findById(data.projectId);
    if (!project) {
      throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
    }

    // Verify partner exists
    const partner = await this.partnerRepository.findById(data.partnerId);
    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    // Verify invoice exists if provided
    if (data.invoiceId) {
      const invoice = await this.repository.getPrisma().invoice.findUnique({
        where: { id: data.invoiceId },
      });
      if (!invoice) {
        throw new NotFoundError("Không tìm thấy hóa đơn");
      }
    }

    const paymentRequest = await this.repository.create({
      projectId: data.projectId,
      partnerId: data.partnerId,
      invoiceId: data.invoiceId,
      amount: typeof data.amount === "string" ? parseFloat(data.amount) : data.amount,
      content: data.content,
      status: data.status,
      paymentMethod: data.paymentMethod,
      createdBy: userId, // Auto-set from JWT session
    });

    // Handle file uploads
    if (files && files.length > 0) {
      const savedFiles: { fileName: string; filePath: string }[] = [];

      for (const file of files) {
        const savedFile = await this.saveFile(file, paymentRequest.id);
        savedFiles.push(savedFile);
      }

      // Save file records to database
      await this.repository.addFiles(paymentRequest.id, savedFiles);
    }

    // Log the action
    if (this.auditLogService && userId) {
      await this.auditLogService.log(userId, "CREATE", "PaymentRequest", paymentRequest.id);
    }

    // Re-fetch to include files
    return this.getPaymentRequestById(paymentRequest.id);
  }

  /**
   * Update payment request with optional new file attachments
   * Only allowed if status is DRAFT or REJECTED
   */
  async updatePaymentRequest(
    id: string,
    data: UpdatePaymentRequestDto,
    files?: MultipartFile[],
  ): Promise<PaymentRequestResponse> {
    // Check if payment request exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    // Business rule: Can only edit if status is DRAFT or REJECTED
    const currentStatus = existing.status as string;
    if (currentStatus !== "DRAFT" && currentStatus !== "REJECTED") {
      throw new ValidationError(MSG.PAYMENT_REQUEST.CANNOT_EDIT);
    }

    // Verify project if being updated
    if (data.projectId) {
      const project = await this.projectRepository.findById(data.projectId);
      if (!project) {
        throw new NotFoundError(MSG.PROJECT.NOT_FOUND);
      }
    }

    // Verify partner if being updated
    if (data.partnerId) {
      const partner = await this.partnerRepository.findById(data.partnerId);
      if (!partner) {
        throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
      }
    }

    // Verify invoice if being updated
    if (data.invoiceId) {
      const invoice = await this.repository.getPrisma().invoice.findUnique({
        where: { id: data.invoiceId },
      });
      if (!invoice) {
        throw new NotFoundError("Không tìm thấy hóa đơn");
      }
    }

    const updateData = {
      projectId: data.projectId,
      partnerId: data.partnerId,
      invoiceId: data.invoiceId,
      content: data.content,
      status: data.status,
      paymentMethod: data.paymentMethod,
      amount: data.amount ? (typeof data.amount === "string" ? parseFloat(data.amount) : data.amount) : undefined,
    };

    await this.repository.update(id, updateData);

    // Handle new file uploads
    if (files && files.length > 0) {
      const savedFiles: { fileName: string; filePath: string }[] = [];

      for (const file of files) {
        const savedFile = await this.saveFile(file, id);
        savedFiles.push(savedFile);
      }

      // Save file records to database
      await this.repository.addFiles(id, savedFiles);
    }

    // Log the action (use createdBy from existing record as userId)
    if (this.auditLogService && existing.createdBy) {
      await this.auditLogService.log(existing.createdBy, "UPDATE", "PaymentRequest", id);
    }

    // Re-fetch to include updated files
    return this.getPaymentRequestById(id);
  }

  /**
   * Update payment request status with workflow validation and logging
   * ADMIN can perform any transition (forward or rollback)
   * Other roles follow strict workflow rules
   */
  async updateStatus(
    id: string,
    data: UpdateStatusDto,
    currentUser: CurrentUser,
  ): Promise<PaymentRequestResponse> {
    // Fetch current request
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    const fromStatus = existing.status as PaymentRequestStatus;
    const toStatus = data.status;

    // If same status, no change needed
    if (fromStatus === toStatus) {
      return this.transformPaymentRequest(existing)!;
    }

    // Validate transition permission
    const isAdmin = currentUser.role === "ADMIN";

    if (!isAdmin) {
      // Check if the role has permission for this transition
      const allowedTransitions = ROLE_TRANSITIONS[currentUser.role] || [];
      const isAllowed = allowedTransitions.some(
        t => t.from === fromStatus && t.to === toStatus,
      );

      if (!isAllowed) {
        throw new ForbiddenError(
          `Bạn không có quyền chuyển trạng thái từ "${fromStatus}" sang "${toStatus}"`,
        );
      }
    }

    // Rejection requires a note
    if (toStatus === "REJECTED" && !data.note) {
      throw new ValidationError("Vui lòng nhập lý do từ chối");
    }

    // Determine the action label for logging
    let action = "STATUS_CHANGE";
    if (toStatus === "REJECTED") {
      action = "REJECTED";
    } else if (toStatus === "PAID") {
      action = "PAID";
    } else if (STATUS_ORDER.indexOf(toStatus) < STATUS_ORDER.indexOf(fromStatus)) {
      action = "ROLLBACK";
    } else {
      action = "APPROVED";
    }

    // Prepare update data
    const updateData: {
      status: PaymentRequestStatus;
      rejectionReason?: string | null;
      approvedAt?: Date | null;
      approvedBy?: string | null;
    } = {
      status: toStatus as PaymentRequestStatus,
    };

    // Handle rejection
    if (toStatus === "REJECTED") {
      updateData.rejectionReason = data.note || null;
    } else {
      // Clear rejection reason if moving out of rejected state
      if (fromStatus === "REJECTED") {
        updateData.rejectionReason = null;
      }
    }

    // Set approval info for approval transitions
    if (["MANAGER_APPROVED", "ACCOUNTANT_APPROVED", "DIRECTOR_APPROVED", "PAID"].includes(toStatus)) {
      updateData.approvedAt = new Date();
      updateData.approvedBy = currentUser.id;
    }

    // Execute update with logging in transaction
    const updated = await this.repository.updateStatusWithLog(
      id,
      updateData,
      {
        userId: currentUser.id,
        action,
        fromStatus,
        toStatus,
        note: data.note,
      },
    );

    // Log the action to audit
    if (this.auditLogService && currentUser.id) {
      await this.auditLogService.log(currentUser.id, action, "PaymentRequest", id);
    }

    return this.transformPaymentRequest(updated)!;
  }

  /**
   * Delete payment request
   * Only allowed if status is DRAFT
   */
  async deletePaymentRequest(id: string) {
    // Check if payment request exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    // Business rule: Can only delete if status is DRAFT
    const currentStatus = existing.status as string;
    if (currentStatus !== "DRAFT") {
      throw new ValidationError(MSG.PAYMENT_REQUEST.CANNOT_DELETE);
    }

    // Delete associated files from disk
    const files = (existing as any).files as Array<{ filePath: string }> | undefined;
    if (files && files.length > 0) {
      for (const file of files) {
        await this.deleteFileFromDisk(file.filePath);
      }
    }

    await this.repository.delete(id);

    // Log the action
    if (this.auditLogService && existing.createdBy) {
      await this.auditLogService.log(existing.createdBy, "DELETE", "PaymentRequest", id);
    }
  }

  /**
   * Delete a specific file from payment request
   */
  async deleteFile(paymentRequestId: string, fileId: string): Promise<void> {
    // Check if payment request exists
    const existing = await this.repository.findById(paymentRequestId);
    if (!existing) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    // Business rule: Can only delete files if status is DRAFT or REJECTED
    const currentStatus = existing.status as string;
    if (currentStatus !== "DRAFT" && currentStatus !== "REJECTED") {
      throw new ValidationError(MSG.PAYMENT_REQUEST.CANNOT_EDIT);
    }

    // Find the file
    const file = await this.repository.findFileById(fileId);
    if (!file || file.paymentRequestId !== paymentRequestId) {
      throw new NotFoundError("Không tìm thấy file");
    }

    // Delete from disk
    await this.deleteFileFromDisk(file.filePath);

    // Delete from database
    await this.repository.deleteFile(fileId);
  }

  // ===========================
  // EXCEL EXPORT
  // ===========================

  /**
   * Export payment request to Excel using template
   */
  async exportExcel(id: string): Promise<{ buffer: Buffer; filename: string }> {
    // Fetch payment request with full relations
    const paymentRequest = await this.repository.findById(id);
    if (!paymentRequest) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    // Check if template exists
    try {
      await fs.access(this.templatePath);
    } catch {
      throw new NotFoundError("Không tìm thấy file template");
    }

    // Load template
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(this.templatePath);

    // Get TT worksheet
    const worksheet = workbook.getWorksheet("TT");
    if (!worksheet) {
      throw new ValidationError("Template không có worksheet");
    }

    // Prepare data
    const project = paymentRequest.project;
    const creator = paymentRequest.creator;
    const today = paymentRequest.createdAt;
    const amount = paymentRequest.amount ? Number(paymentRequest.amount) : 0;
    const amountInWords = numberToVietnamese(amount);

    // Date
    const dateStr = `Ngày ${today.getDate()} tháng ${today.getMonth() + 1} năm ${today.getFullYear()}`;
    this.setCellValue(worksheet, "F1", dateStr);

    // Project info
    if (project) {
      this.setCellValue(
        worksheet,
        "C4",
        `Tên CT: ${project.name} /Mã CT: ${project.code} /Bộ phận(N-viên): ${(creator as any).department}`,
      );
    }

    if (creator) {
      const row5Cell = worksheet.getCell("A5");

      const baseFont = row5Cell.font || { name: "Times New Roman", size: 12 };

      const boldFont = { ...baseFont, bold: true };

      row5Cell.value = {
        richText: [
          { text: "Người đề nghị: ", font: baseFont },
          { text: "(a)", font: boldFont },
          { text: ` ${creator.name} / `, font: baseFont },
          { text: "(A)", font: boldFont },
          { text: ` ${creator.department}`, font: baseFont },
        ],
      };
    }

    this.setCellValue(worksheet, "A18", paymentRequest.content || "");
    this.setCellValue(worksheet, "G18", amount);

    this.setCellValue(worksheet, "A22", `Số tiền thanh toán bằng chữ: ${amountInWords}`);
    worksheet.getCell("A22").font = { italic: true };

    // Generate buffer
    const buffer = (await workbook.xlsx.writeBuffer()) as unknown as Buffer;

    // Generate filename
    const timestamp = new Date().toISOString().slice(0, 10);
    const projectCode = project?.code?.replace(/[^a-zA-Z0-9]/g, "_") || "DNTT";
    const filename = `DNTT_${projectCode}_${timestamp}.xlsx`;

    return { buffer, filename };
  }

  /**
   * Helper to set cell value safely
   */
  private setCellValue(worksheet: ExcelJS.Worksheet, cellAddress: string, value: string | number): void {
    try {
      const cell = worksheet.getCell(cellAddress);
      cell.value = value;
    } catch (error) {
      console.error(`Error setting cell ${cellAddress}:`, error);
    }
  }

  /**
   * Add files to an existing payment request
   */
  async addFiles(paymentRequestId: string, files: MultipartFile[]): Promise<PaymentRequestResponse> {
    // Check if payment request exists
    const existing = await this.repository.findById(paymentRequestId);
    if (!existing) {
      throw new NotFoundError(MSG.PAYMENT_REQUEST.NOT_FOUND);
    }

    // Business rule: Can only add files if status is DRAFT or REJECTED
    const currentStatus = existing.status as string;
    if (currentStatus !== "DRAFT" && currentStatus !== "REJECTED") {
      throw new ValidationError(MSG.PAYMENT_REQUEST.CANNOT_EDIT);
    }

    if (files && files.length > 0) {
      const savedFiles: { fileName: string; filePath: string }[] = [];

      for (const file of files) {
        const savedFile = await this.saveFile(file, paymentRequestId);
        savedFiles.push(savedFile);
      }

      // Save file records to database
      await this.repository.addFiles(paymentRequestId, savedFiles);
    }

    // Re-fetch to include updated files
    return this.getPaymentRequestById(paymentRequestId);
  }
}
