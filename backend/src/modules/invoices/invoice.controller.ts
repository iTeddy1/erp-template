import { FastifyRequest, FastifyReply } from 'fastify';
import { InvoiceService } from './invoice.service.js';
import { MSG } from '../../common/constants/messages.vi.js';
import {
  createInvoiceSchema,
  updateInvoiceSchema,
  getInvoicesQuerySchema,
} from './dtos/invoice.dto.js';
import { parseMultipartBody } from '../../common/utils/multipart.helper.js';

/**
 * Invoice Controller - HTTP Request Handlers
 * Uses attachFieldsToBody: true configuration for multipart
 */

export class InvoiceController {
  constructor(private service: InvoiceService) {}

  /**
   * GET /invoices - Get all invoices with pagination and filters
   */
  getInvoices = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getInvoicesQuerySchema.parse(request.query);
    const result = await this.service.getInvoices(query);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: result.data,
      pagination: result.pagination,
    });
  };

  /**
   * GET /invoices/all - Get all invoices without pagination (for grouping)
   */
  getAllInvoices = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getInvoicesQuerySchema.parse(request.query);
    const result = await this.service.getAllInvoices(query);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: result.data,
    });
  };

  /**
   * GET /invoices/:id - Get invoice by ID
   */
  getInvoiceById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const invoice = await this.service.getInvoiceById(id);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: invoice,
    });
  };

  /**
   * POST /invoices - Create new invoice
   */
  createInvoice = async (request: FastifyRequest, reply: FastifyReply) => {
    const contentType = request.headers['content-type'] || '';

    if (contentType.includes('multipart/form-data')) {
      // Multipart form data with file
      const { fields, files } = parseMultipartBody(request.body);
      const file = files[0]; // Invoice only supports single file

      const data = createInvoiceSchema.parse({
        direction: fields.direction,
        projectId: fields.projectId,
        partnerId: fields.partnerId,
        invoiceNumber: fields.invoiceNumber,
        issueDate: fields.issueDate,
        amount: parseFloat(fields.amount),
        vatRate: parseInt(fields.vatRate),
        status: fields.status,
      });

      const invoice = await this.service.createInvoice(data, file);

      return reply.status(201).send({
        success: true,
        message: MSG.INVOICE.CREATED,
        data: invoice,
      });
    }

    // Regular JSON request without file
    const data = createInvoiceSchema.parse(request.body);
    const invoice = await this.service.createInvoice(data);

    return reply.status(201).send({
      success: true,
      message: MSG.INVOICE.CREATED,
      data: invoice,
    });
  };

  /**
   * PATCH /invoices/:id - Update invoice
   */
  updateInvoice = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const contentType = request.headers['content-type'] || '';

    if (contentType.includes('multipart/form-data')) {
      // Multipart form data with file
      const { fields, files } = parseMultipartBody(request.body);
      const file = files[0]; // Invoice only supports single file

      // Fields are already extracted values, validate directly
      const validatedData = updateInvoiceSchema.parse({
        ...fields,
        amount: fields.amount ? parseFloat(fields.amount) : undefined,
        vatRate: fields.vatRate ? parseInt(fields.vatRate) : undefined,
      });
      
      const invoice = await this.service.updateInvoice(id, validatedData, file);

      return reply.status(200).send({
        success: true,
        message: MSG.INVOICE.UPDATED,
        data: invoice,
      });
    }

    // Regular JSON request without file
    const data = updateInvoiceSchema.parse(request.body);
    const invoice = await this.service.updateInvoice(id, data);

    return reply.status(200).send({
      success: true,
      message: MSG.INVOICE.UPDATED,
      data: invoice,
    });
  };

  /**
   * DELETE /invoices/:id - Delete invoice
   */
  deleteInvoice = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    await this.service.deleteInvoice(id);

    return reply.status(200).send({
      success: true,
      message: MSG.INVOICE.DELETED,
    });
  };
}
