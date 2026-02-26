import { PartnerRepository } from "./partner.repository.js";
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  PartnerResponseDto,
  PartnerAccountResponseDto,
} from "./dtos/partner.dto.js";
import { CreatePartnerAccountDto, UpdatePartnerAccountDto } from "./dtos/partner-account.dto.js";
import { NotFoundError, ConflictError } from "@/common/exceptions/app-error.js";
import { MSG } from "@/common/constants/messages.vi.js";
import { PartnerType } from "@prisma/client";
export class PartnerService {
  constructor(private readonly partnerRepository: PartnerRepository) {}

  async getPartners(params: {
    page?: number;
    limit?: number;
    search?: string;
    type?: PartnerType;
  }): Promise<{
    data: PartnerResponseDto[];
    pagination: { total: number; page: number; limit: number; totalPages: number };
  }> {
    const page = params.page || 1;
    const limit = params.limit || 10;
    const skip = (page - 1) * limit;

    const { partners, total } = await this.partnerRepository.findAll({
      skip,
      take: limit,
      search: params.search,
      type: params.type,
      includeAccounts: false,
    });

    return {
      data: partners,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get partner by ID
   */
  async getPartnerById(id: string, includeAccounts = false): Promise<PartnerResponseDto> {
    const partner = await this.partnerRepository.findById(id, includeAccounts);

    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    return partner;
  }

  /**
   * Create new partner
   */
  async createPartner(dto: CreatePartnerDto): Promise<PartnerResponseDto> {
    // Check if tax code already exists
    const existingPartner = await this.partnerRepository.findByTaxCode(dto.taxCode);
    if (existingPartner) {
      throw new ConflictError(MSG.PARTNER.TAX_CODE_EXISTS);
    }

    const partner = await this.partnerRepository.create({
      name: dto.name,
      taxCode: dto.taxCode,
      address: dto.address,
      type: dto.type,
    });

    return partner;
  }

  /**
   * Update partner
   */
  async updatePartner(id: string, dto: UpdatePartnerDto): Promise<PartnerResponseDto> {
    // Check if partner exists
    const existingPartner = await this.partnerRepository.findById(id);
    if (!existingPartner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    // If updating tax code, check if new tax code already exists
    if (dto.taxCode) {
      const taxCodeExists = await this.partnerRepository.existsByTaxCode(dto.taxCode, id);
      if (taxCodeExists) {
        throw new ConflictError(MSG.PARTNER.TAX_CODE_EXISTS);
      }
    }

    const partner = await this.partnerRepository.update(id, dto);
    return partner;
  }

  /**
   * Delete partner
   */
  async deletePartner(id: string): Promise<void> {
    // Check if partner exists
    const existingPartner = await this.partnerRepository.findById(id);
    if (!existingPartner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    await this.partnerRepository.delete(id);
  }

  // ==================== PARTNER ACCOUNTS ====================

  /**
   * Get all accounts for a partner
   */
  async getPartnerAccounts(partnerId: string): Promise<PartnerAccountResponseDto[]> {
    // Verify partner exists
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    const accounts = await this.partnerRepository.findAccountsByPartnerId(partnerId);
    return accounts;
  }

  /**
   * Create partner account
   */
  async createPartnerAccount(partnerId: string, dto: CreatePartnerAccountDto): Promise<PartnerAccountResponseDto> {
    // Verify partner exists
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    const account = await this.partnerRepository.createAccount(partnerId, dto);
    return account;
  }

  /**
   * Update partner account
   */
  async updatePartnerAccount(
    partnerId: string,
    accountId: string,
    dto: UpdatePartnerAccountDto,
  ): Promise<PartnerAccountResponseDto> {
    // Verify partner exists
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    // Verify account exists and belongs to partner
    const account = await this.partnerRepository.findAccountById(accountId);
    if (!account || account.partnerId !== partnerId) {
      throw new NotFoundError(MSG.PARTNER.ACCOUNT_NOT_FOUND);
    }

    const updatedAccount = await this.partnerRepository.updateAccount(accountId, dto);
    return updatedAccount;
  }

  /**
   * Delete partner account
   */
  async deletePartnerAccount(partnerId: string, accountId: string): Promise<void> {
    // Verify partner exists
    const partner = await this.partnerRepository.findById(partnerId);
    if (!partner) {
      throw new NotFoundError(MSG.PARTNER.NOT_FOUND);
    }

    // Verify account exists and belongs to partner
    const account = await this.partnerRepository.findAccountById(accountId);
    if (!account || account.partnerId !== partnerId) {
      throw new NotFoundError(MSG.PARTNER.ACCOUNT_NOT_FOUND);
    }

    await this.partnerRepository.deleteAccount(accountId);
  }
}
