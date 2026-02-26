import { FastifyRequest, FastifyReply } from "fastify";
import { PartnerService } from "./partner.service.js";
import {
  CreatePartnerDto,
  UpdatePartnerDto,
  GetPartnersQueryDto,
  createPartnerSchema,
  updatePartnerSchema,
  getPartnersQuerySchema,
} from "./dtos/partner.dto.js";
import {
  CreatePartnerAccountDto,
  UpdatePartnerAccountDto,
  createPartnerAccountSchema,
  updatePartnerAccountSchema,
} from "./dtos/partner-account.dto.js";
import { MSG } from "@/common/constants/messages.vi.js";

export class PartnerController {
  constructor(private readonly partnerService: PartnerService) {}

  /**
   * GET /partners - Get all partners
   */
  async getPartners(request: FastifyRequest<{ Querystring: GetPartnersQueryDto }>, reply: FastifyReply) {
    try {
      const query = getPartnersQuerySchema.parse(request.query);
      const result = await this.partnerService.getPartners(query);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: result.data,
        pagination: result.pagination,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * GET /partners/:id - Get partner by ID
   */
  async getPartnerById(
    request: FastifyRequest<{ Params: { id: string }; Querystring: { includeAccounts?: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const includeAccounts = request.query.includeAccounts === "true";
      const partner = await this.partnerService.getPartnerById(id, includeAccounts);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * POST /partners - Create new partner
   */
  async createPartner(request: FastifyRequest<{ Body: CreatePartnerDto }>, reply: FastifyReply) {
    try {
      const dto = createPartnerSchema.parse(request.body);
      const partner = await this.partnerService.createPartner(dto);

      return reply.status(201).send({
        success: true,
        message: MSG.PARTNER.CREATED,
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * PATCH /partners/:id - Update partner
   */
  async updatePartner(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdatePartnerDto }>,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params;
      const dto = updatePartnerSchema.parse(request.body);
      const partner = await this.partnerService.updatePartner(id, dto);

      return reply.status(200).send({
        success: true,
        message: MSG.PARTNER.UPDATED,
        data: partner,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * DELETE /partners/:id - Delete partner
   */
  async deletePartner(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      await this.partnerService.deletePartner(id);

      return reply.status(200).send({
        success: true,
        message: MSG.PARTNER.DELETED,
      });
    } catch (error) {
      throw error;
    }
  }

  // ==================== PARTNER ACCOUNTS ====================

  /**
   * GET /partners/:partnerId/accounts - Get all accounts for a partner
   */
  async getPartnerAccounts(request: FastifyRequest<{ Params: { partnerId: string } }>, reply: FastifyReply) {
    try {
      const { partnerId } = request.params;
      const accounts = await this.partnerService.getPartnerAccounts(partnerId);

      return reply.status(200).send({
        success: true,
        message: MSG.SUCCESS.FETCHED,
        data: accounts,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * POST /partners/:partnerId/accounts - Create partner account
   */
  async createPartnerAccount(
    request: FastifyRequest<{ Params: { partnerId: string }; Body: CreatePartnerAccountDto }>,
    reply: FastifyReply,
  ) {
    try {
      const { partnerId } = request.params;
      const dto = createPartnerAccountSchema.parse(request.body);
      const account = await this.partnerService.createPartnerAccount(partnerId, dto);

      return reply.status(201).send({
        success: true,
        message: MSG.PARTNER_ACCOUNT.CREATED,
        data: account,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * PATCH /partners/:partnerId/accounts/:accountId - Update partner account
   */
  async updatePartnerAccount(
    request: FastifyRequest<{
      Params: { partnerId: string; accountId: string };
      Body: UpdatePartnerAccountDto;
    }>,
    reply: FastifyReply,
  ) {
    try {
      const { partnerId, accountId } = request.params;
      const dto = updatePartnerAccountSchema.parse(request.body);
      const account = await this.partnerService.updatePartnerAccount(partnerId, accountId, dto);

      return reply.status(200).send({
        success: true,
        message: MSG.PARTNER_ACCOUNT.UPDATED,
        data: account,
      });
    } catch (error) {
      throw error;
    }
  }

  /**
   * DELETE /partners/:partnerId/accounts/:accountId - Delete partner account
   */
  async deletePartnerAccount(
    request: FastifyRequest<{ Params: { partnerId: string; accountId: string } }>,
    reply: FastifyReply,
  ) {
    try {
      const { partnerId, accountId } = request.params;
      await this.partnerService.deletePartnerAccount(partnerId, accountId);

      return reply.status(200).send({
        success: true,
        message: MSG.PARTNER_ACCOUNT.DELETED,
      });
    } catch (error) {
      throw error;
    }
  }
}
