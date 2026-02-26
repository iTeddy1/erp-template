import { PrismaClient, PaymentRequestStatus, PaymentMethod } from "@prisma/client";

const paymentRequestInclude = {
  partner: true,
  project: {
    include: {
      investor: true,
    },
  },
  invoice: true,
  creator: true,
  approver: true,
  files: true,
  logs: {
    orderBy: { createdAt: "desc" as const },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          department: true,
        },
      },
    },
  },
};

export class PaymentRequestRepository {
  constructor(private prisma: PrismaClient) {}

  getPrisma() {
    return this.prisma;
  }

  /**
   * Find all payment requests
   */
  async findAll(options: { page: number; limit: number; projectId?: string; status?: PaymentRequestStatus }) {
    const { page, limit, projectId, status } = options;
    const skip = (page - 1) * limit;

    const where = {
      AND: [projectId ? { projectId } : {}, status ? { status } : {}],
    };

    const [paymentRequests, total] = await Promise.all([
      this.prisma.paymentRequest.findMany({
        where,
        skip,
        take: limit,
        include: paymentRequestInclude,
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.paymentRequest.count({ where }),
    ]);

    return { paymentRequests, total };
  }

  /**
   * Find payment request by ID
   */
  async findById(id: string) {
    return this.prisma.paymentRequest.findUnique({
      where: { id },
      include: paymentRequestInclude,
    });
  }

  /**
   * Create new payment request
   */
  async create(data: {
    projectId: string;
    partnerId: string;
    invoiceId?: string;
    amount: number;
    content?: string;
    status?: PaymentRequestStatus;
    paymentMethod?: PaymentMethod;
    createdBy?: string;
  }) {
    return this.prisma.paymentRequest.create({
      data,
      include: paymentRequestInclude,
    });
  }

  /**
   * Update payment request
   */
  async update(
    id: string,
    data: {
      projectId?: string;
      partnerId?: string;
      invoiceId?: string | null;
      amount?: number;
      content?: string;
      status?: PaymentRequestStatus;
      paymentMethod?: PaymentMethod;
      rejectionReason?: string | null;
      approvedAt?: Date | null;
      approvedBy?: string | null;
    },
  ) {
    return this.prisma.paymentRequest.update({
      where: { id },
      data,
      include: paymentRequestInclude,
    });
  }

  /**
   * Update status with transaction logging
   */
  async updateStatusWithLog(
    id: string,
    data: {
      status: PaymentRequestStatus;
      rejectionReason?: string | null;
      approvedAt?: Date | null;
      approvedBy?: string | null;
    },
    logData: {
      userId?: string;
      action: string;
      fromStatus: string | null;
      toStatus: string;
      note?: string;
    },
  ) {
    return this.prisma.$transaction(async tx => {
      // Update the payment request
      const updated = await tx.paymentRequest.update({
        where: { id },
        data,
        include: paymentRequestInclude,
      });

      // Create the log entry
      await tx.paymentRequestLog.create({
        data: {
          paymentRequestId: id,
          userId: logData.userId,
          action: logData.action,
          fromStatus: logData.fromStatus,
          toStatus: logData.toStatus,
          note: logData.note,
        },
      });

      // Re-fetch with logs
      return tx.paymentRequest.findUnique({
        where: { id },
        include: paymentRequestInclude,
      });
    });
  }

  /**
   * Delete payment request
   */
  async delete(id: string) {
    return this.prisma.paymentRequest.delete({
      where: { id },
    });
  }

  /**
   * Add files to payment request
   */
  async addFiles(paymentRequestId: string, files: { fileName: string; filePath: string }[]) {
    return this.prisma.paymentRequestFile.createMany({
      data: files.map(file => ({
        paymentRequestId,
        fileName: file.fileName,
        filePath: file.filePath,
      })),
    });
  }

  /**
   * Get files for a payment request
   */
  async getFiles(paymentRequestId: string) {
    return this.prisma.paymentRequestFile.findMany({
      where: { paymentRequestId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Delete a file by ID
   */
  async deleteFile(fileId: string) {
    return this.prisma.paymentRequestFile.delete({
      where: { id: fileId },
    });
  }

  /**
   * Find file by ID
   */
  async findFileById(fileId: string) {
    return this.prisma.paymentRequestFile.findUnique({
      where: { id: fileId },
    });
  }
}
