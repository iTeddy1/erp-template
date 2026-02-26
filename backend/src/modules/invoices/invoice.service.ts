import { InvoiceRepository } from "./invoice.repository.js";
import { NotFoundError } from "@/common/exceptions/app-error.js";
import { MSG } from "@/common/constants/messages.vi.js";
import type { CreateInvoiceDto, UpdateInvoiceDto, GetInvoicesQueryDto } from "./dtos/invoice.dto.js";
import type { InvoiceResponse } from "./dtos/invoice.response.js";
import { MultipartFile } from "@fastify/multipart";
import path from "path";
import fs from "fs/promises";

export class InvoiceService {
  private uploadDir: string;

  constructor(
    private repository: InvoiceRepository,
    private projectRepository: any, // Will be injected
    private partnerRepository: any, // Will be injected
  ) {
    this.uploadDir = path.join(process.cwd(), "uploads", "invoices");
  }

  /**
   * Save uploaded invoice file to disk
   */
  private async saveFile(file: MultipartFile, invoiceNumber: string): Promise<string> {
    // Create directory structure: uploads/invoices/
    await fs.mkdir(this.uploadDir, { recursive: true });

    // Generate unique filename
    const timestamp = Date.now();
    const ext = path.extname(file.filename);
    const sanitizedInvoiceNumber = invoiceNumber.replace(/[^a-zA-Z0-9]/g, "_");
    const filename = `${sanitizedInvoiceNumber}-${timestamp}${ext}`;
    const fullPath = path.join(this.uploadDir, filename);

    // Save file buffer to disk
    const buffer = await file.toBuffer();
    await fs.writeFile(fullPath, buffer);

    // Return relative path for URL
    return `/uploads/invoices/${filename}`;
  }

  /**
   * Delete file from disk
   */
  private async deleteFile(attachmentUrl: string): Promise<void> {
    try {
      if (attachmentUrl && attachmentUrl.startsWith("/uploads/invoices/")) {
        const filename = attachmentUrl.split("/").pop();
        if (filename) {
          const fullPath = path.join(this.uploadDir, filename);
          await fs.unlink(fullPath);
        }
      }
    } catch (error) {
      // Log error but don't throw - file might already be deleted
      console.error("Error deleting file:", error);
    }
  }

  /**
   * Calculate VAT amount and total amount from amount and vatRate
   */
  private calculateVatAndTotal(amount: number, vatRate: number) {
    const vatAmount = amount * (vatRate / 100);
    const totalAmount = amount + vatAmount;
    return { vatAmount, totalAmount };
  }

  /**
   * Transform Prisma Decimal to number for JSON responses
   */
  private transformInvoice(invoice: any): InvoiceResponse | null {
    if (!invoice) return null;

    return {
      ...invoice,
      amount: invoice.amount ? Number(invoice.amount) : null,
      vatRate: invoice.vatRate,
      vatAmount: invoice.vatAmount ? Number(invoice.vatAmount) : null,
      totalAmount: invoice.totalAmount ? Number(invoice.totalAmount) : null,
      // Also transform partner and project if included
      partner: invoice.partner
        ? {
            ...invoice.partner,
          }
        : undefined,
      project: invoice.project
        ? {
            ...invoice.project,
            totalValue: invoice.project.totalValue ? Number(invoice.project.totalValue) : null,
          }
        : undefined,
    };
  }

  /**
   * Transform array of invoices
   */
  private transformInvoices(invoices: any[]): InvoiceResponse[] {
    return invoices.map(inv => this.transformInvoice(inv)!);
  }

  /**
   * Get all invoices with pagination and filters
   */
  async getInvoices(query: GetInvoicesQueryDto) {
    const page = parseInt(query.page) || 1;
    const limit = parseInt(query.limit) || 10;

    const { invoices, total } = await this.repository.findAll({
      page,
      limit,
      projectId: query.projectId,
      partnerId: query.partnerId,
      direction: query.direction as any,
      status: query.status as any,
    });

    return {
      data: this.transformInvoices(invoices),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get all invoices without pagination (for grouping on frontend)
   */
  async getAllInvoices(query: GetInvoicesQueryDto) {
    const invoices = await this.repository.findAllForGrouping({
      projectId: query.projectId,
      partnerId: query.partnerId,
      direction: query.direction as "IN" | "OUT" | undefined,
      status: query.status as "DRAFT" | "PENDING" | "PAID" | "CANCELLED" | undefined,
    });

    return {
      data: this.transformInvoices(invoices),
    };
  }

  /**
   * Get invoice by ID
   */
  async getInvoiceById(id: string): Promise<InvoiceResponse> {
    const invoice = await this.repository.findById(id);

    if (!invoice) {
      throw new NotFoundError(MSG.INVOICE.NOT_FOUND);
    }

    return this.transformInvoice(invoice)!;
  }

  /**
   * Create new invoice with auto-calculation of VAT and total
   */
  async createInvoice(data: CreateInvoiceDto, file?: MultipartFile): Promise<InvoiceResponse> {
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

    // Auto-calculate vatAmount and totalAmount
    const { vatAmount, totalAmount } = this.calculateVatAndTotal(data.amount, data.vatRate);

    // Handle file upload if provided
    let attachmentUrl = data.attachmentUrl;
    if (file) {
      attachmentUrl = await this.saveFile(file, data.invoiceNumber);
    }

    const invoice = await this.repository.create({
      projectId: data.projectId,
      partnerId: data.partnerId,
      invoiceNumber: data.invoiceNumber,
      issueDate: new Date(data.issueDate),
      direction: data.direction,
      status: data.status || "DRAFT",
      amount: data.amount,
      vatRate: data.vatRate,
      vatAmount,
      totalAmount,
      attachmentUrl,
    });

    return this.transformInvoice(invoice)!;
  }

  /**
   * Update invoice with auto-recalculation of VAT and total
   */
  async updateInvoice(id: string, data: UpdateInvoiceDto, file?: MultipartFile): Promise<InvoiceResponse> {
    // Check if invoice exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.INVOICE.NOT_FOUND);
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

    // Handle file upload if provided
    let attachmentUrl = data.attachmentUrl;
    if (file) {
      // Delete old file if exists
      if ((existing as any).attachmentUrl) {
        await this.deleteFile((existing as any).attachmentUrl);
      }
      // Save new file
      const invoiceNumber = data.invoiceNumber || (existing as any).invoiceNumber || "invoice";
      attachmentUrl = await this.saveFile(file, invoiceNumber);
    }

    // Recalculate VAT and total if amount or vatRate changed
    const amount = data.amount !== undefined ? data.amount : Number((existing as any).amount || 0);
    const vatRate = data.vatRate !== undefined ? data.vatRate : (existing as any).vatRate || 0;

    let calculatedFields = {};
    if (data.amount !== undefined || data.vatRate !== undefined) {
      const { vatAmount, totalAmount } = this.calculateVatAndTotal(amount, vatRate);
      calculatedFields = { vatAmount, totalAmount };
    }

    const updateData = {
      ...data,
      ...calculatedFields,
      attachmentUrl,
      issueDate: data.issueDate ? new Date(data.issueDate) : undefined,
    };

    const invoice = await this.repository.update(id, updateData);
    return this.transformInvoice(invoice)!;
  }

  /**
   * Delete invoice
   */
  async deleteInvoice(id: string) {
    // Check if invoice exists
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(MSG.INVOICE.NOT_FOUND);
    }

    await this.repository.delete(id);
  }
}
