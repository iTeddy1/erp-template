/**
 * Vietnamese Localization Messages
 * All API responses (success, errors, validation) in Vietnamese
 */

export const MSG = {
  SUCCESS: {
    CREATED: 'Tạo mới thành công',
    UPDATED: 'Cập nhật thành công',
    DELETED: 'Xóa thành công',
    LOGIN: 'Đăng nhập thành công',
    LOGOUT: 'Đăng xuất thành công',
    FETCHED: 'Lấy dữ liệu thành công',
    REGISTERED: 'Đăng ký thành công',
  },

  ERROR: {
    NOT_FOUND: 'Không tìm thấy dữ liệu',
    EXISTS: 'Dữ liệu đã tồn tại',
    INVALID_CREDENTIALS: 'Email hoặc mật khẩu không chính xác',
    UNAUTHORIZED: 'Bạn không có quyền truy cập',
    FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này',
    INTERNAL_SERVER: 'Lỗi hệ thống, vui lòng thử lại sau',
    BAD_REQUEST: 'Yêu cầu không hợp lệ',
    INVALID_TOKEN: 'Token không hợp lệ hoặc đã hết hạn',
    TOKEN_EXPIRED: 'Phiên đăng nhập đã hết hạn',
    DUPLICATE_EMAIL: 'Email đã được sử dụng',
    INVALID_ID: 'ID không hợp lệ',
  },

  VALIDATION: {
    REQUIRED: 'Trường này là bắt buộc',
    INVALID_EMAIL: 'Email không hợp lệ',
    INVALID_FORMAT: 'Định dạng không hợp lệ',
    MIN_LENGTH: 'Độ dài tối thiểu là {min} ký tự',
    MAX_LENGTH: 'Độ dài tối đa là {max} ký tự',
    PASSWORD_MIN: 'Mật khẩu phải có ít nhất 6 ký tự',
    INVALID_UUID: 'UUID không hợp lệ',
    INVALID_DATE: 'Ngày tháng không hợp lệ',
    INVALID_NUMBER: 'Số không hợp lệ',
    POSITIVE_NUMBER: 'Số phải lớn hơn 0',
  },

  // Entity specific messages
  USER: {
    NOT_FOUND: 'Không tìm thấy người dùng',
    CREATED: 'Tạo người dùng thành công',
    UPDATED: 'Cập nhật người dùng thành công',
    DELETED: 'Xóa người dùng thành công',
    EMAIL_EXISTS: 'Email đã tồn tại',
    INVALID_ROLE: 'Vai trò không hợp lệ',
  },

  ROLE: {
    NOT_FOUND: 'Không tìm thấy vai trò',
    CREATED: 'Tạo vai trò thành công',
    UPDATED: 'Cập nhật vai trò thành công',
    DELETED: 'Xóa vai trò thành công',
    CODE_EXISTS: 'Mã vai trò đã tồn tại',
  },

  PROJECT: {
    NOT_FOUND: 'Không tìm thấy dự án',
    EXIST_CODE: 'Mã dự án đã tồn tại',
    CREATED: 'Tạo dự án thành công',
    UPDATED: 'Cập nhật dự án thành công',
    DELETED: 'Xóa dự án thành công',
    INVALID_DATE: 'Ngày kết thúc phải sau ngày bắt đầu',
  },

  PHASE: {
    NOT_FOUND: 'Không tìm thấy giai đoạn',
    CREATED: 'Thêm giai đoạn thành công',
    UPDATED: 'Cập nhật giai đoạn thành công',
    DELETED: 'Xóa giai đoạn thành công',
  },

  DOCUMENT: {
    NOT_FOUND: 'Không tìm thấy tài liệu',
    CREATED: 'Thêm tài liệu thành công',
    UPDATED: 'Cập nhật tài liệu thành công',
    DELETED: 'Xóa tài liệu thành công',
  },

  PARTNER: {
    NOT_FOUND: 'Không tìm thấy đối tác',
    CREATED: 'Tạo đối tác thành công',
    UPDATED: 'Cập nhật đối tác thành công',
    DELETED: 'Xóa đối tác thành công',
    TAX_CODE_EXISTS: 'Mã số thuế đã tồn tại',
    EXISTS: 'Mã số thuế hoặc đối tác đã tồn tại',
    ACCOUNT_NOT_FOUND: 'Không tìm thấy tài khoản ngân hàng',
  },

  PARTNER_ACCOUNT: {
    CREATED: 'Thêm tài khoản thành công',
    UPDATED: 'Cập nhật tài khoản thành công',
    DELETED: 'Xóa tài khoản thành công',
  },

  INVOICE: {
    NOT_FOUND: 'Không tìm thấy hóa đơn',
    CREATED: 'Tạo hóa đơn thành công',
    UPDATED: 'Cập nhật hóa đơn thành công',
    DELETED: 'Xóa hóa đơn thành công',
    CANCELLED: 'Hủy hóa đơn thành công',
    INVOICE_NUMBER_EXISTS: 'Số hóa đơn đã tồn tại',
    INVALID_TOTAL: 'Tổng tiền không khớp (Total phải bằng Subtotal + Tax)',
  },

  PAYMENT_REQUEST: {
    NOT_FOUND: 'Không tìm thấy yêu cầu thanh toán',
    CREATED: 'Tạo yêu cầu thanh toán thành công',
    UPDATED: 'Cập nhật yêu cầu thanh toán thành công',
    DELETED: 'Xóa yêu cầu thanh toán thành công',
    SUBMITTED: 'Gửi yêu cầu thanh toán thành công',
    APPROVED: 'Phê duyệt yêu cầu thanh toán thành công',
    REJECTED: 'Từ chối yêu cầu thanh toán thành công',
    CANNOT_EDIT: 'Không thể chỉnh sửa yêu cầu đã gửi',
    CANNOT_DELETE: 'Không thể xóa yêu cầu đã gửi',
    INVALID_STATUS: 'Trạng thái không hợp lệ',
  },

  APPROVAL: {
    NOT_FOUND: 'Không tìm thấy phê duyệt',
    CREATED: 'Đã phê duyệt thành công',
    REJECTED: 'Đã từ chối yêu cầu',
    NOT_ALLOWED: 'Bạn không có quyền duyệt yêu cầu này',
    ALREADY_PROCESSED: 'Yêu cầu này đã được xử lý',
    ALREADY_APPROVED: 'Đã phê duyệt trước đó',
    ALREADY_REJECTED: 'Đã từ chối trước đó',
    NOT_YOUR_TURN: 'Chưa đến lượt bạn phê duyệt',
  },

  AUDIT_LOG: {
    LIST_FETCHED: 'Lấy lịch sử hoạt động thành công',
  },

  TASK: {
    NOT_FOUND: 'Không tìm thấy công việc',
    CREATED: 'Tạo công việc thành công',
    UPDATED: 'Cập nhật công việc thành công',
    DELETED: 'Xóa công việc thành công',
  },

  STANDARD_DOC: {
    NOT_FOUND: 'Không tìm thấy tài liệu chuẩn',
    CREATED: 'Tạo tài liệu chuẩn thành công',
    UPDATED: 'Cập nhật tài liệu chuẩn thành công',
    EXCEL_ROW_EXISTS: 'Số thứ tự dòng Excel đã tồn tại',
  },

  PROJECT_DOC: {
    NOT_FOUND: 'Không tìm thấy tài liệu dự án',
    INITIALIZED: 'Khởi tạo tài liệu dự án thành công',
    UPDATED: 'Cập nhật tài liệu thành công',
    GENERATED: 'Tạo tài liệu từ mẫu thành công',
    NO_TEMPLATE: 'Tài liệu này không có mẫu (template) để tạo',
    TEMPLATE_NOT_FOUND: 'Không tìm thấy file template',
    UPLOADED: 'Upload file thành công',
    FILE_DELETED: 'Xóa file thành công',
    INVALID_FILE_TYPE: 'Loại file không được hỗ trợ. Chỉ chấp nhận PDF, Image hoặc Word',
    EXPORT_SUCCESS: 'Xuất Excel thành công',
  },
} as const;

// Helper type for message keys
export type MessageKey = keyof typeof MSG;
export type SuccessMessageKey = keyof typeof MSG.SUCCESS;
export type ErrorMessageKey = keyof typeof MSG.ERROR;
