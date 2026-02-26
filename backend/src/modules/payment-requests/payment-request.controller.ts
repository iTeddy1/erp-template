import { FastifyRequest, FastifyReply } from "fastify";
import { PaymentRequestService } from "./payment-request.service.js";
import { MSG } from "@/common/constants/messages.vi.js";
import {
  createPaymentRequestSchema,
  updatePaymentRequestSchema,
  getPaymentRequestsQuerySchema,
  updateStatusSchema,
} from "./dtos/payment-request.dto.js";
import { parseMultipartBody } from "@/common/utils/multipart.helper.js";

export class PaymentRequestController {
  constructor(private service: PaymentRequestService) {}

  /**
   * GET /payment-requests - Get all payment requests with pagination and filters
   */
  getPaymentRequests = async (request: FastifyRequest, reply: FastifyReply) => {
    const query = getPaymentRequestsQuerySchema.parse(request.query);
    const result = await this.service.getPaymentRequests(query);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: result.data,
      pagination: result.pagination,
    });
  };

  /**
   * GET /payment-requests/:id - Get payment request by ID
   */
  getPaymentRequestById = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const paymentRequest = await this.service.getPaymentRequestById(id);

    return reply.status(200).send({
      success: true,
      message: MSG.SUCCESS.FETCHED,
      data: paymentRequest,
    });
  };

  /**
   * POST /payment-requests - Create new payment request (multipart/form-data)
   * createdBy is automatically set from JWT session
   */
  createPaymentRequest = async (request: FastifyRequest, reply: FastifyReply) => {
    const { fields, files } = parseMultipartBody(request.body);

    if (files.length === 0) {
      return reply.status(400).send({
        success: false,
        message: "Vui lòng đính kèm ít nhất một file",
      });
    }

    // Get user ID from JWT session
    const user = (request as any).user;
    const userId = user?.id;

    // Parse and validate the data (without createdBy - it's auto-set)
    const data = createPaymentRequestSchema.parse({
      projectId: fields.projectId,
      partnerId: fields.partnerId,
      invoiceId: fields.invoiceId,
      amount: fields.amount,
      content: fields.content,
      status: fields.status,
      paymentMethod: fields.paymentMethod,
    });

    // Create payment request with files and auto-set createdBy from session
    const paymentRequest = await this.service.createPaymentRequest(data, files, userId);

    return reply.status(201).send({
      success: true,
      message: MSG.PAYMENT_REQUEST.CREATED,
      data: paymentRequest,
    });
  };

  /**
   * PATCH /payment-requests/:id - Update payment request
   */
  updatePaymentRequest = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const contentType = request.headers["content-type"] || "";

    if (contentType.includes("multipart/form-data")) {
      // Handle multipart/form-data with attachFieldsToBody: true
      const { fields, files } = parseMultipartBody(request.body);

      const data = updatePaymentRequestSchema.parse({
        ...fields,
        invoiceId: fields.invoiceId === "" ? null : fields.invoiceId, // Allow clearing invoice
      });
      const paymentRequest = await this.service.updatePaymentRequest(id, data, files.length > 0 ? files : undefined);

      return reply.status(200).send({
        success: true,
        message: MSG.PAYMENT_REQUEST.UPDATED,
        data: paymentRequest,
      });
    } else {
      const data = updatePaymentRequestSchema.parse(request.body);
      const paymentRequest = await this.service.updatePaymentRequest(id, data);

      return reply.status(200).send({
        success: true,
        message: MSG.PAYMENT_REQUEST.UPDATED,
        data: paymentRequest,
      });
    }
  };

  /**
   * DELETE /payment-requests/:id - Delete payment request
   */
  deletePaymentRequest = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    await this.service.deletePaymentRequest(id);

    return reply.status(200).send({
      success: true,
      message: MSG.PAYMENT_REQUEST.DELETED,
    });
  };

  /**
   * POST /payment-requests/:id/files - Add files to existing payment request
   */
  addFiles = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const { files } = parseMultipartBody(request.body);

    if (files.length === 0) {
      return reply.status(400).send({
        success: false,
        message: "Không có file nào được gửi lên",
      });
    }

    const paymentRequest = await this.service.addFiles(id, files);

    return reply.status(200).send({
      success: true,
      message: "Thêm file thành công",
      data: paymentRequest,
    });
  };

  /**
   * PATCH /payment-requests/:id/status - Update payment request status (workflow transition)
   * Body: { status: string, note?: string }
   */
  updateStatus = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };
    const user = (request as any).user;

    if (!user) {
      return reply.status(401).send({
        success: false,
        message: "Unauthorized",
      });
    }

    const data = updateStatusSchema.parse(request.body);
    const currentUser = {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    };

    const paymentRequest = await this.service.updateStatus(id, data, currentUser);

    return reply.status(200).send({
      success: true,
      message: MSG.PAYMENT_REQUEST.UPDATED,
      data: paymentRequest,
    });
  };

  /**
   * DELETE /payment-requests/:id/files/:fileId - Delete a file from payment request
   */
  deleteFile = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id, fileId } = request.params as { id: string; fileId: string };

    await this.service.deleteFile(id, fileId);

    return reply.status(200).send({
      success: true,
      message: "Xóa file thành công",
    });
  };

  /**
   * GET /payment-requests/:id/export - Export payment request to Excel
   */
  exportExcel = async (request: FastifyRequest, reply: FastifyReply) => {
    const { id } = request.params as { id: string };

    const { buffer, filename } = await this.service.exportExcel(id);

    return reply
      .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
      .header("Content-Disposition", `attachment; filename="${encodeURIComponent(filename)}"`)
      .send(buffer);
  };
}
