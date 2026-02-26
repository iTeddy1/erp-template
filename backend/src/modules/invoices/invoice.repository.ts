import { PrismaClient } from "@prisma/client";

export class InvoiceRepository {
  constructor(private prisma: PrismaClient) {}

  /**
   * Find all invoices with pagination and filters
   */
  async findAll(options: {
    page: number;
    limit: number;
    projectId?: string;
    partnerId?: string;
    direction?: "IN" | "OUT";
    status?: "DRAFT" | "PENDING" | "PAID" | "CANCELLED";
    groupByProject?: boolean;
  }) {
    const { page, limit, projectId, partnerId, direction, status } = options;
    const skip = (page - 1) * limit;

    const where = {
      AND: [
        projectId ? { projectId } : {},
        partnerId ? { partnerId } : {},
        direction ? { direction } : {},
        status ? { status } : {},
      ],
    };

    const [invoices, total] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        skip,
        take: limit,
        include: {
          partner: true,
          project: true,
        },
        orderBy: [{ project: { code: "asc" } }, { createdAt: "desc" }],
      }),
      this.prisma.invoice.count({ where }),
    ]);

    return { invoices, total };
  }

  /**
   * Find all invoices without pagination (for grouping)
   */
  async findAllForGrouping(options: {
    projectId?: string;
    partnerId?: string;
    direction?: "IN" | "OUT";
    status?: "DRAFT" | "PENDING" | "PAID" | "CANCELLED";
  }) {
    const { projectId, partnerId, direction, status } = options;

    const where = {
      AND: [
        projectId ? { projectId } : {},
        partnerId ? { partnerId } : {},
        direction ? { direction } : {},
        status ? { status } : {},
      ],
    };

    return this.prisma.invoice.findMany({
      where,
      include: {
        partner: true,
        project: true,
      },
      orderBy: [{ project: { code: "asc" } }, { createdAt: "desc" }],
    });
  }

  /**
   * Find invoice by ID
   */
  async findById(id: string) {
    return this.prisma.invoice.findUnique({
      where: { id },
      include: {
        partner: true,
        project: true,
      },
    });
  }

  /**
   * Create new invoice
   */
  async create(data: {
    projectId: string;
    partnerId: string;
    invoiceNumber: string;
    issueDate: Date;
    direction: "IN" | "OUT";
    status?: "DRAFT" | "PENDING" | "PAID" | "CANCELLED";
    amount: number;
    vatRate: number;
    vatAmount: number;
    totalAmount: number;
    attachmentUrl?: string;
  }) {
    return this.prisma.invoice.create({
      data,
      include: {
        partner: true,
        project: true,
      },
    });
  }

  /**
   * Update invoice
   */
  async update(
    id: string,
    data: {
      projectId?: string;
      partnerId?: string;
      invoiceNumber?: string;
      issueDate?: Date;
      direction?: "IN" | "OUT";
      status?: "DRAFT" | "PENDING" | "PAID" | "CANCELLED";
      amount?: number;
      vatRate?: number;
      vatAmount?: number;
      totalAmount?: number;
      attachmentUrl?: string;
    },
  ) {
    return this.prisma.invoice.update({
      where: { id },
      data,
      include: {
        partner: true,
        project: true,
      },
    });
  }

  /**
   * Delete invoice
   */
  async delete(id: string) {
    return this.prisma.invoice.delete({
      where: { id },
    });
  }

  /**
   * Check if invoice number exists for a partner
   */
  async existsByInvoiceNumber(invoiceNumber: string, partnerId: string, excludeId?: string) {
    const invoice = await this.prisma.invoice.findFirst({
      where: {
        invoiceNumber,
        partnerId,
      },
      select: { id: true },
    });

    if (!invoice) return false;
    if (excludeId && invoice.id === excludeId) return false;
    return true;
  }
}
