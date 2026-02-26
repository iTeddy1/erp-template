import { PrismaClient, Partner, PartnerAccount, PartnerType } from "@prisma/client";

export class PartnerRepository {
  constructor(private readonly prisma: PrismaClient) {}

  /**
   * Find all partners with pagination
   */
  async findAll(params: {
    skip?: number;
    take?: number;
    search?: string;
    type?: PartnerType;
    includeAccounts?: boolean;
  }): Promise<{ partners: any[]; total: number }> {
    const { skip = 0, take = 10, search, type, includeAccounts = false } = params;

    const where: any = {};

    // Search filter
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { taxCode: { contains: search, mode: "insensitive" } },
      ];
    }

    // Type filter
    if (type) {
      where.type = type;
    }

    const [partners, total] = await Promise.all([
      this.prisma.partner.findMany({
        where,
        skip,
        take,
        orderBy: { name: "asc" },
        include: includeAccounts ? { accounts: true } : undefined,
      }),
      this.prisma.partner.count({ where }),
    ]);

    return { partners, total };
  }

  /**
   * Find partner by ID
   */
  async findById(id: string, includeAccounts = false): Promise<any | null> {
    return this.prisma.partner.findUnique({
      where: { id },
      include: includeAccounts ? { accounts: true } : undefined,
    });
  }

  /**
   * Find partner by tax code
   */
  async findByTaxCode(taxCode: string): Promise<Partner | null> {
    return this.prisma.partner.findFirst({
      where: { taxCode },
    });
  }

  /**
   * Create new partner
   */
  async create(data: { name: string; taxCode: string; address?: string; type: PartnerType }): Promise<Partner> {
    return this.prisma.partner.create({
      data,
    });
  }

  /**
   * Update partner by ID
   */
  async update(
    id: string,
    data: {
      name?: string;
      taxCode?: string;
      address?: string;
      type?: PartnerType;
    },
  ): Promise<Partner> {
    return this.prisma.partner.update({
      where: { id },
      data,
    });
  }

  /**
   * Delete partner by ID
   */
  async delete(id: string): Promise<Partner> {
    return this.prisma.partner.delete({
      where: { id },
    });
  }

  /**
   * Check if tax code exists (excluding a specific ID)
   */
  async existsByTaxCode(taxCode: string, excludeId?: string): Promise<boolean> {
    const count = await this.prisma.partner.count({
      where: {
        taxCode,
        ...(excludeId && { id: { not: excludeId } }),
      },
    });

    return count > 0;
  }

  // ==================== PARTNER ACCOUNTS ====================

  /**
   * Find all accounts for a partner
   */
  async findAccountsByPartnerId(partnerId: string): Promise<PartnerAccount[]> {
    return this.prisma.partnerAccount.findMany({
      where: { partnerId },
      orderBy: { createdAt: "desc" },
    });
  }

  /**
   * Find account by ID
   */
  async findAccountById(accountId: string): Promise<PartnerAccount | null> {
    return this.prisma.partnerAccount.findUnique({
      where: { id: accountId },
    });
  }

  /**
   * Create partner account
   */
  async createAccount(
    partnerId: string,
    data: {
      accountType: any;
      bankName?: string;
      accountNumber: string;
      accountHolder?: string;
      branch?: string;
      isActive?: boolean;
    },
  ): Promise<PartnerAccount> {
    return this.prisma.partnerAccount.create({
      data: {
        partnerId,
        ...data,
      },
    });
  }

  /**
   * Update partner account
   */
  async updateAccount(
    accountId: string,
    data: {
      accountType?: any;
      bankName?: string;
      accountNumber?: string;
      accountHolder?: string;
      branch?: string;
      isActive?: boolean;
    },
  ): Promise<PartnerAccount> {
    return this.prisma.partnerAccount.update({
      where: { id: accountId },
      data,
    });
  }

  /**
   * Delete partner account
   */
  async deleteAccount(accountId: string): Promise<PartnerAccount> {
    return this.prisma.partnerAccount.delete({
      where: { id: accountId },
    });
  }
}
