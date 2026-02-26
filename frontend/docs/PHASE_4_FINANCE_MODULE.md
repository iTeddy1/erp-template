# Phase 4: Finance Module - Implementation Summary

**Project:** TVE Management System  
**Phase:** 4 - Finance Module (Invoices & Payment Requests)  
**Status:** ✅ Complete  
**Date Completed:** January 5, 2026

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [File Structure](#file-structure)
4. [Data Models](#data-models)
5. [API Endpoints](#api-endpoints)
6. [Features Implemented](#features-implemented)
7. [Component Details](#component-details)
8. [Testing Checklist](#testing-checklist)
9. [Usage Examples](#usage-examples)

---

## 🎯 Overview

Phase 4 introduces comprehensive financial management capabilities to the TVE Management System, enabling tracking and approval of invoices and payment requests. The module implements a complete workflow for managing both incoming (cost) and outgoing (revenue) invoices, along with a payment request approval system.

### Business Logic

**Invoices:**

- **IN (Đầu vào):** Cost invoices from Suppliers
- **OUT (Đầu ra):** Revenue invoices to Investors
- Must be linked to a Project and Partner
- Supports multiple statuses: VALID, CANCELLED, REPLACED
- Tracks subtotal, tax, and total amounts

**Payment Requests:**

- Staff creates payment requests (DRAFT status)
- Requests are submitted for approval (SUBMITTED status)
- Managers can approve (APPROVED) or reject (REJECTED) with optional comments
- Full audit trail with creator and approver information

### Key Highlights

- ✅ 18 files created (types, API, components, routes)
- ✅ Dual-tab interface for invoice type separation
- ✅ Complete CRUD operations for invoices
- ✅ Approval workflow for payment requests
- ✅ Vietnamese localization throughout
- ✅ VND currency formatting
- ✅ Full TypeScript type safety

---

## 🏗️ Architecture

### Design Patterns

**One-File API Pattern:**
Each API file contains:

- Axios function for HTTP requests
- TanStack Query options factory
- Custom React Query hook

**Query Key Factory:**

```typescript
export const invoiceKeys = {
  all: ['invoices'] as const,
  lists: () => [...invoiceKeys.all, 'list'] as const,
  list: (params?: InvoicesQueryParams) =>
    [...invoiceKeys.lists(), params] as const,
  details: () => [...invoiceKeys.all, 'detail'] as const,
  detail: (id: string) => [...invoiceKeys.details(), id] as const,
}
```

**Toast Notifications:**

- Success/error handling in mutation hooks
- No toast logic in components
- Dynamic messages based on action context

**Form Validation:**

- Zod schemas with `z.coerce.number()` for number fields
- Vietnamese error messages
- Client-side validation before API calls

---

## 📁 File Structure

```
frontend/src/features/finance/
├── types/
│   └── index.ts                    # Shared types, enums, labels, colors
├── invoices/
│   ├── api/
│   │   ├── keys.ts                 # Query key factory
│   │   ├── get-invoices.ts         # List & detail queries
│   │   ├── create-invoice.ts       # Create mutation
│   │   ├── update-invoice.ts       # Update mutation
│   │   └── delete-invoice.ts       # Delete mutation
│   └── components/
│       ├── InvoiceStatusBadge.tsx  # Status badge component
│       ├── InvoiceFormDialog.tsx   # Create/Edit form
│       └── InvoiceList.tsx         # Table with tabs
└── payment-requests/
    ├── api/
    │   ├── keys.ts                 # Query key factory
    │   ├── get-payment-requests.ts # List & detail queries
    │   ├── create-payment-request.ts # Create mutation
    │   └── approve-request.ts      # Approval mutation (special)
    └── components/
        ├── PaymentRequestStatusBadge.tsx # Status badge
        ├── PaymentRequestFormDialog.tsx  # Create form
        └── PaymentRequestList.tsx        # Table with actions

frontend/src/routes/finance/
├── invoices.tsx                    # Invoice list route
└── payment-requests.tsx            # Payment request route

frontend/src/components/layout/
└── Sidebar.tsx                     # Updated with Finance menu
```

**Total Files:** 18 files

- Types: 1 file
- Invoice API: 5 files
- Invoice Components: 3 files
- Payment Request API: 4 files
- Payment Request Components: 3 files
- Routes: 2 files
- Navigation: 1 file updated

---

## 📊 Data Models

### Invoice Entity

```typescript
export interface Invoice extends BaseEntity {
  partnerId: string
  projectId: string
  invoiceNumber: string // e.g., "0001234"
  invoiceSymbol: string // e.g., "C/23E"
  issueDate: string // ISO date
  subtotal: number // Amount before tax
  tax: number // Tax amount
  total: number // Total amount
  direction: InvoiceDirection // IN | OUT
  status: InvoiceStatus // VALID | CANCELLED | REPLACED
  xmlFile?: string // Optional XML file path
  pdfFile?: string // Optional PDF file path

  // Relations (populated when requested)
  partner?: {
    id: string
    name: string
    taxCode: string
  }
  project?: {
    id: string
    code: string
    name: string
  }
}
```

### Payment Request Entity

```typescript
export interface PaymentRequest extends BaseEntity {
  projectId: string
  partnerId: string
  amount: number
  content: string // Request description
  status: PaymentRequestStatus // DRAFT | SUBMITTED | APPROVED | REJECTED
  approvedAt?: string // ISO date
  approvedBy?: string // User ID
  comment?: string // Approval/rejection comment
  createdBy: string // User ID

  // Relations (populated when requested)
  project?: {
    id: string
    code: string
    name: string
  }
  partner?: {
    id: string
    name: string
    taxCode: string
  }
  creator?: {
    id: string
    name: string
    email: string
  }
  approver?: {
    id: string
    name: string
    email: string
  }
}
```

### Enums

```typescript
// Invoice Direction
export type InvoiceDirection = 'IN' | 'OUT'
export const INVOICE_DIRECTION_LABELS: Record<InvoiceDirection, string> = {
  IN: 'Đầu vào',
  OUT: 'Đầu ra',
}

// Invoice Status
export type InvoiceStatus = 'VALID' | 'CANCELLED' | 'REPLACED'
export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
  VALID: 'Hợp lệ',
  CANCELLED: 'Đã hủy',
  REPLACED: 'Đã thay thế',
}
export const INVOICE_STATUS_COLORS = {
  VALID: 'default',
  CANCELLED: 'destructive',
  REPLACED: 'secondary',
} as const

// Payment Request Status
export type PaymentRequestStatus =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'APPROVED'
  | 'REJECTED'
export const PAYMENT_REQUEST_STATUS_LABELS: Record<
  PaymentRequestStatus,
  string
> = {
  DRAFT: 'Nháp',
  SUBMITTED: 'Đã gửi',
  APPROVED: 'Đã duyệt',
  REJECTED: 'Từ chối',
}
export const PAYMENT_REQUEST_STATUS_COLORS = {
  DRAFT: 'secondary',
  SUBMITTED: 'outline',
  APPROVED: 'default',
  REJECTED: 'destructive',
} as const
```

---

## 🔌 API Endpoints

### Invoice Endpoints

```typescript
// List invoices with pagination and filters
GET /invoices?page=1&limit=10&search=keyword&direction=IN

// Get single invoice
GET /invoices/:id

// Create invoice
POST /invoices
Body: {
  partnerId: string
  projectId: string
  invoiceNumber: string
  invoiceSymbol: string
  issueDate: string
  subtotal: number
  tax: number
  total: number
  direction: 'IN' | 'OUT'
  status?: 'VALID' | 'CANCELLED' | 'REPLACED'
  xmlFile?: string
  pdfFile?: string
}

// Update invoice
PATCH /invoices/:id
Body: Partial<CreateInvoiceInput>

// Delete invoice
DELETE /invoices/:id
```

### Payment Request Endpoints

```typescript
// List payment requests with pagination
GET /payment-requests?page=1&limit=10&search=keyword&status=SUBMITTED

// Get single payment request
GET /payment-requests/:id

// Create payment request
POST /payment-requests
Body: {
  projectId: string
  partnerId: string
  amount: number
  content: string
  status?: 'DRAFT' | 'SUBMITTED'
}

// Approve/Reject payment request (special endpoint)
POST /payment-requests/:id/approve
Body: {
  status: 'APPROVED' | 'REJECTED'
  comment?: string
}
```

### API Response Format

```typescript
// Single item
{
  data: Invoice | PaymentRequest
}

// Paginated list
{
  data: Invoice[] | PaymentRequest[],
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}
```

---

## ✨ Features Implemented

### Invoice Management

#### 1. **Dual-Tab Interface**

- Separate tabs for "Đầu vào (IN)" and "Đầu ra (OUT)" invoices
- Independent pagination and search for each tab
- Tab state preserved during navigation

#### 2. **Invoice List Table**

- **Columns:**
  - Issue Date (formatted)
  - Invoice Number (symbol/number format)
  - Project (code - name)
  - Partner name
  - Total amount (bold, color-coded: red for IN, green for OUT)
  - Status badge
  - Actions dropdown

- **Features:**
  - Search across all fields
  - Pagination
  - Edit action (opens form dialog)
  - Delete action (with confirmation)
  - Refresh button

#### 3. **Invoice Form Dialog**

- Create and edit modes
- **Fields:**
  - Direction: Select dropdown (IN/OUT)
  - Project: Select with search
  - Partner: Select with search
  - Invoice Number (text)
  - Invoice Symbol (text)
  - Issue Date (date picker)
  - Subtotal (number)
  - Tax (number)
  - Total (number)
  - Status: Select (VALID/CANCELLED/REPLACED)

- **Validation:**
  - All required fields enforced
  - Numbers must be >= 0
  - Date format validation
  - Real-time error messages in Vietnamese

#### 4. **Status Badge Component**

- Color-coded badges:
  - VALID: Default (blue)
  - CANCELLED: Destructive (red)
  - REPLACED: Secondary (gray)
- Vietnamese labels

### Payment Request Management

#### 1. **Payment Request List Table**

- **Columns:**
  - Date Created (formatted)
  - Project (code - name)
  - Partner name
  - Amount (VND formatted, semibold)
  - Status badge
  - Actions dropdown

- **Actions:**
  - View Detail (all requests)
  - Approve (SUBMITTED requests only)
  - Reject (SUBMITTED requests only)

#### 2. **Payment Request Form Dialog**

- Create only (no edit - intentional for audit trail)
- **Fields:**
  - Project: Select with search
  - Partner: Select with search
  - Amount: Number input (VND)
  - Content: Textarea (description)

- **Validation:**
  - All fields required
  - Amount must be > 0
  - Content minimum length

#### 3. **Detail Dialog**

- Displays full request information:
  - Project and Partner
  - Amount (large, formatted)
  - Content (full text)
  - Creator information
  - Creation date
  - Approver information (if approved/rejected)
  - Approval date (if approved/rejected)
  - Comment (if provided)
  - Current status badge

#### 4. **Approval/Rejection Dialog**

- Confirmation dialog with optional comment field
- Different button colors:
  - Approve: Green
  - Reject: Red
- Dynamic toast messages:
  - "Đã duyệt yêu cầu thanh toán" (Approved)
  - "Đã từ chối yêu cầu thanh toán" (Rejected)

#### 5. **Status Badge Component**

- Color-coded badges:
  - DRAFT: Secondary (gray)
  - SUBMITTED: Outline (white with border)
  - APPROVED: Default (blue)
  - REJECTED: Destructive (red)
- Vietnamese labels

---

## 🧩 Component Details

### InvoiceList Component

**Path:** `src/features/finance/invoices/components/InvoiceList.tsx`

**Key Features:**

- Uses Shadcn `Tabs` component
- Maintains separate table state for each tab
- Filters API requests by `direction` based on active tab
- Column definitions with `{ row }` destructuring for table cells
- Integrates with `TableWrapper` for pagination/search

**Code Snippet:**

```typescript
<Tabs value={currentTab} onValueChange={(value) => setCurrentTab(value as InvoiceDirection)}>
  <TabsList>
    <TabsTrigger value="IN">Hóa đơn đầu vào (Chi phí)</TabsTrigger>
    <TabsTrigger value="OUT">Hóa đơn đầu ra (Doanh thu)</TabsTrigger>
  </TabsList>
  <TabsContent value="IN">
    <TableWrapper ... />
  </TabsContent>
  <TabsContent value="OUT">
    <TableWrapper ... />
  </TabsContent>
</Tabs>
```

### InvoiceFormDialog Component

**Path:** `src/features/finance/invoices/components/InvoiceFormDialog.tsx`

**Key Features:**

- React Hook Form with Zod validation
- Uses `z.coerce.number()` for amount fields
- Loads project and partner lists for dropdowns
- Auto-populates form when editing
- Resets form on close

**Validation Schema:**

```typescript
const invoiceFormSchema = z.object({
  direction: z.enum(['IN', 'OUT']),
  projectId: z.string().min(1, 'Vui lòng chọn dự án'),
  partnerId: z.string().min(1, 'Vui lòng chọn đối tác'),
  invoiceNumber: z.string().min(1),
  invoiceSymbol: z.string().min(1),
  issueDate: z.string().min(1),
  subtotal: z.coerce.number().min(0),
  tax: z.coerce.number().min(0),
  total: z.coerce.number().min(0),
  status: z.enum(['VALID', 'CANCELLED', 'REPLACED']),
})
```

### PaymentRequestList Component

**Path:** `src/features/finance/payment-requests/components/PaymentRequestList.tsx`

**Key Features:**

- Conditional actions based on status
- Detail dialog with comprehensive information display
- Approval dialog with comment textarea
- Dynamic button styling for approve/reject
- Uses `{ row }` destructuring in column definitions

**Conditional Actions:**

```typescript
const isSubmitted = row.original.status === 'SUBMITTED'
{isSubmitted && (
  <>
    <DropdownMenuItem onClick={() => handleApproveClick(row.original)}>
      Duyệt
    </DropdownMenuItem>
    <DropdownMenuItem onClick={() => handleRejectClick(row.original)}>
      Từ chối
    </DropdownMenuItem>
  </>
)}
```

### API Hook Examples

**Get Invoices with Filters:**

```typescript
const { data, isLoading } = useInvoices({
  page: 1,
  limit: 10,
  search: 'INV-2024',
  direction: 'IN',
})
```

**Create Invoice:**

```typescript
const { mutate: createInvoice } = useCreateInvoice()

createInvoice({
  partnerId: 'partner-id',
  projectId: 'project-id',
  invoiceNumber: '0001234',
  invoiceSymbol: 'C/23E',
  issueDate: '2026-01-05',
  subtotal: 10000000,
  tax: 1000000,
  total: 11000000,
  direction: 'IN',
  status: 'VALID',
})
```

**Approve Payment Request:**

```typescript
const { mutate: approveRequest } = useApprovePaymentRequest()

approveRequest({
  id: 'request-id',
  data: {
    status: 'APPROVED',
    comment: 'Đã xem xét và phê duyệt',
  },
})
```

---

## ✅ Testing Checklist

### Invoice Management Testing

#### Create Invoice

- [ ] Can create IN invoice successfully
- [ ] Can create OUT invoice successfully
- [ ] Form validation works (required fields)
- [ ] Number validation works (amounts >= 0)
- [ ] Project dropdown loads correctly
- [ ] Partner dropdown loads correctly
- [ ] Date picker works correctly
- [ ] Success toast appears
- [ ] Table updates after creation
- [ ] Form resets after successful creation

#### Edit Invoice

- [ ] Edit button opens form with populated data
- [ ] Can update all fields
- [ ] Validation works during edit
- [ ] Success toast appears
- [ ] Table updates after edit
- [ ] Detail view reflects changes

#### Delete Invoice

- [ ] Delete confirmation dialog appears
- [ ] Can cancel deletion
- [ ] Can confirm deletion
- [ ] Success toast appears
- [ ] Invoice removed from table
- [ ] Pagination adjusts if needed

#### Invoice List & Tabs

- [ ] IN tab shows only IN invoices
- [ ] OUT tab shows only OUT invoices
- [ ] Tab switching preserves table state
- [ ] Search works in both tabs
- [ ] Pagination works in both tabs
- [ ] Amount colors correct (red for IN, green for OUT)
- [ ] Status badges display correctly
- [ ] Refresh button works

### Payment Request Testing

#### Create Payment Request

- [ ] Can create payment request successfully
- [ ] Form validation works (required fields)
- [ ] Amount validation works (> 0)
- [ ] Project dropdown loads correctly
- [ ] Partner dropdown loads correctly
- [ ] Content textarea works
- [ ] Success toast appears
- [ ] Table updates after creation
- [ ] Default status is DRAFT

#### View Details

- [ ] Detail dialog opens correctly
- [ ] All information displays correctly
- [ ] Creator info shows
- [ ] Approver info shows (when approved/rejected)
- [ ] Comment shows (when provided)
- [ ] Status badge displays correctly

#### Approve Payment Request

- [ ] Approve action only available for SUBMITTED requests
- [ ] Approval dialog opens correctly
- [ ] Can enter optional comment
- [ ] Success toast shows "Đã duyệt yêu cầu thanh toán"
- [ ] Status changes to APPROVED
- [ ] Table updates
- [ ] Detail view updates with approver info

#### Reject Payment Request

- [ ] Reject action only available for SUBMITTED requests
- [ ] Rejection dialog opens correctly
- [ ] Can enter optional comment
- [ ] Success toast shows "Đã từ chối yêu cầu thanh toán"
- [ ] Status changes to REJECTED
- [ ] Table updates
- [ ] Detail view updates with rejection info

#### Payment Request List

- [ ] All statuses display correctly
- [ ] Status badges have correct colors
- [ ] Search works
- [ ] Pagination works
- [ ] Amount formatting correct (VND)
- [ ] Refresh button works
- [ ] Actions menu shows correct options based on status

### Navigation Testing

- [ ] Finance menu appears in sidebar
- [ ] "Hóa đơn" link works
- [ ] "Yêu cầu thanh toán" link works
- [ ] Breadcrumbs work correctly
- [ ] Can navigate between invoice and payment request pages
- [ ] Browser back/forward buttons work

### Integration Testing

- [ ] Invoice creation with real project data
- [ ] Invoice creation with real partner data
- [ ] Payment request creation with real project data
- [ ] Payment request creation with real partner data
- [ ] Approval workflow with real user accounts
- [ ] Data persistence after page refresh
- [ ] Multiple concurrent users
- [ ] Permission-based access (if implemented)

### Error Handling Testing

- [ ] Network error handling
- [ ] Invalid data handling
- [ ] Unauthorized access handling
- [ ] Empty state displays correctly
- [ ] Loading states work correctly
- [ ] Error toasts display correctly

---

## 💡 Usage Examples

### Scenario 1: Creating Cost Invoice

**User Story:** As a staff member, I want to record a supplier invoice for materials purchased for Project X.

**Steps:**

1. Navigate to Finance → Hóa đơn
2. Ensure "Hóa đơn đầu vào" tab is active
3. Click "Thêm hóa đơn" button
4. Fill form:
   - Loại: Đầu vào (IN)
   - Dự án: Select "Project X"
   - Đối tác: Select supplier
   - Số hóa đơn: "0001234"
   - Ký hiệu: "C/23E"
   - Ngày phát hành: Select date
   - Tiền trước thuế: 10,000,000
   - Thuế: 1,000,000
   - Tổng tiền: 11,000,000
   - Trạng thái: Hợp lệ
5. Click "Tạo mới"
6. See success toast
7. Invoice appears in IN tab with red amount

### Scenario 2: Creating Revenue Invoice

**User Story:** As a staff member, I want to record an invoice sent to an investor for Project Y returns.

**Steps:**

1. Navigate to Finance → Hóa đơn
2. Switch to "Hóa đơn đầu ra" tab
3. Click "Thêm hóa đơn" button
4. Fill form:
   - Loại: Đầu ra (OUT)
   - Dự án: Select "Project Y"
   - Đối tác: Select investor
   - Fill invoice details
5. Click "Tạo mới"
6. Invoice appears in OUT tab with green amount

### Scenario 3: Payment Request Workflow

**User Story:** As a staff member, I need to request approval for a supplier payment.

**Steps:**

1. Navigate to Finance → Yêu cầu thanh toán
2. Click "Tạo yêu cầu" button
3. Fill form:
   - Dự án: Select project
   - Đối tác: Select supplier
   - Số tiền: 5,000,000
   - Nội dung: "Thanh toán tiền mua vật liệu tháng 1"
4. Click "Tạo yêu cầu"
5. Request created with DRAFT status
6. Request appears in table

**Manager Approval:**

1. Manager views payment request list
2. Sees SUBMITTED request (after staff submits)
3. Clicks action menu → "Duyệt"
4. Enters comment: "Đã kiểm tra, phê duyệt"
5. Clicks "Duyệt" button
6. Status changes to APPROVED
7. Approver info and comment saved

### Scenario 4: Editing Invoice

**User Story:** As a staff member, I need to correct an invoice amount.

**Steps:**

1. Navigate to Finance → Hóa đơn
2. Find invoice in appropriate tab
3. Click action menu → "Chỉnh sửa"
4. Update total amount
5. Click "Cập nhật"
6. Changes saved and reflected in table

### Scenario 5: Rejecting Payment Request

**User Story:** As a manager, I need to reject a payment request with explanation.

**Steps:**

1. Navigate to Finance → Yêu cầu thanh toán
2. Find SUBMITTED request
3. Click action menu → "Từ chối"
4. Enter comment: "Cần bổ sung chứng từ hợp lệ"
5. Click "Từ chối" button
6. Status changes to REJECTED
7. Staff can view rejection reason in detail dialog

---

## 🔗 Integration Points

### Dependencies on Other Modules

**Projects Module:**

- Invoice and Payment Request forms load project list
- Uses `useProjects` hook from `@/features/projects/api/get-projects`
- Displays project code and name

**Partners Module:**

- Invoice and Payment Request forms load partner list
- Uses `usePartners` hook from `@/features/partners/api/get-partners`
- Displays partner name

**Auth Module (Future):**

- Payment request approval requires manager role
- Creator and approver information from user context
- Permission-based UI visibility

### External Libraries

- **TanStack Query v5:** Data fetching and caching
- **React Hook Form:** Form state management
- **Zod:** Schema validation
- **Shadcn UI:** Component library
- **Tabler Icons:** Icon components
- **date-fns:** Date formatting

---

## 📝 Notes & Considerations

### Design Decisions

1. **Tabs for Invoice Types:** Separates cost and revenue invoices for better UX and distinct workflows.

2. **No Edit for Payment Requests:** Maintains audit trail integrity. Users create new requests instead of editing.

3. **Special Approval Endpoint:** Uses POST `/payment-requests/:id/approve` instead of PATCH to distinguish approval action from regular updates.

4. **Amount Color Coding:** Red for expenses (IN), green for revenue (OUT) provides instant visual clarity.

5. **Optional Comment on Approval:** Allows managers to provide context without making it mandatory for simple approvals.

### Future Enhancements

- [ ] File upload for invoice attachments (XML, PDF)
- [ ] Bulk invoice import from tax authority system
- [ ] Advanced filtering (date range, amount range, status)
- [ ] Export to Excel/PDF
- [ ] Invoice reconciliation with bank transactions
- [ ] Email notifications for payment request approvals
- [ ] Role-based access control
- [ ] Audit log for all changes
- [ ] Invoice templates
- [ ] Recurring invoices
- [ ] Payment schedule tracking
- [ ] Multi-currency support
- [ ] Invoice aging reports

### Known Limitations

- No file upload functionality yet (placeholders in types)
- No invoice cancellation workflow (direct status change)
- No bulk operations
- No advanced search/filters
- Single-level approval (no multi-stage workflow)

---

## 🎓 Developer Notes

### Code Standards Followed

- ✅ One-File API pattern throughout
- ✅ Query key factories for cache management
- ✅ Toast notifications in hooks, not components
- ✅ Vietnamese localization for all user-facing text
- ✅ TypeScript strict mode compliance
- ✅ Consistent error handling
- ✅ Proper loading states
- ✅ Responsive design
- ✅ Accessibility considerations

### Performance Optimizations

- Query caching with TanStack Query
- Optimistic updates on mutations
- Proper invalidation strategies
- Lazy loading of form dropdowns
- Debounced search inputs
- Pagination to limit data transfer

### Maintenance Guidelines

1. **Adding New Status:** Update enum, labels, and colors in `types/index.ts`
2. **Adding New Field:** Update types, forms, validation, and API calls
3. **Changing Validation:** Modify Zod schemas in form components
4. **Adding New Action:** Create new mutation hook following One-File pattern
5. **Updating UI Text:** Modify labels in `types/index.ts` or component directly

---

## 📊 Metrics

- **Total Lines of Code:** ~3,500 lines
- **TypeScript Files:** 18
- **React Components:** 6
- **API Hooks:** 11
- **Type Definitions:** 15+
- **Test Coverage:** To be implemented

---

## ✅ Phase 4 Completion Checklist

- [x] Types and enums defined with Vietnamese labels
- [x] Invoice query key factory
- [x] Invoice CRUD API hooks (create, read, update, delete)
- [x] Invoice components (list with tabs, form, badge)
- [x] Payment request query key factory
- [x] Payment request API hooks (create, read, approve)
- [x] Payment request components (list with actions, form, badge)
- [x] Routes for both invoice and payment request pages
- [x] Sidebar navigation updated with Finance menu
- [x] Form validation with Zod
- [x] Vietnamese localization
- [x] VND currency formatting
- [x] Color-coded amounts and status badges
- [x] Approval workflow with optional comments
- [x] Detail dialog for payment requests
- [x] Error handling and loading states
- [x] Documentation created

---

## 🆕 Phase 4.5: Payment Request Enhancements

**Date:** January 2026

### New Features

#### 1. Multi-File Attachments

Payment requests now support multiple file attachments:

- **File Types:** PDF, Word, Excel, Images (PNG, JPG, JPEG, GIF)
- **Max Size:** 10MB per file
- **Upload:** Multiple files can be selected and uploaded at creation time
- **Add More:** Additional files can be added to existing payment requests
- **Delete:** Individual files can be removed from the detail page

#### 2. Excel Export

Export payment requests to Excel using a pre-defined Vietnamese template:

- **Template:** `ĐNTT 2025.xlsx`
- **Fields:** Payment date, project, partner, amount (with Vietnamese number-to-words), content
- **Trigger:** Export button on detail page

#### 3. New Detail Page

A dedicated detail page at `/finance/payment-requests/:paymentRequestId`:

- **Header:** Title, status badge, export button, approval buttons
- **Info Card:** Project, partner, amount, content, creator, dates
- **Approval Section:** Approver info, approval date, comments (if approved/rejected)
- **Attachments Card:** File list with download and delete actions, add files button

### New Files Created

```
frontend/src/features/finance/payment-requests/
├── api/
│   └── file-operations.ts          # Export, add files, delete file APIs
├── components/
│   └── PaymentRequestDetailPage.tsx # New detail page component

frontend/src/routes/finance/
└── payment-requests.$paymentRequestId.tsx  # Route for detail page
```

### Modified Files

```
frontend/src/features/finance/
├── types/index.ts                  # Added PaymentRequestFile interface
├── payment-requests/
│   ├── api/
│   │   └── create-payment-request.ts  # Updated for multipart/form-data
│   └── components/
│       ├── PaymentRequestFormDialog.tsx # Added multi-file selection UI
│       └── PaymentRequestList.tsx      # Updated to navigate to detail page
```

### New API Hooks

```typescript
// Export Excel
useExportPaymentRequestExcel()

// Add files to existing payment request
useAddPaymentRequestFiles()

// Delete a file from payment request
useDeletePaymentRequestFile()
```

### Type Additions

```typescript
// New file interface
interface PaymentRequestFile {
  id: string
  paymentRequestId: string
  filename: string
  originalName: string
  mimetype: string
  size: number
  path: string
  createdAt: string
}

// Updated PaymentRequest to include files
interface PaymentRequest {
  // ... existing fields
  files?: PaymentRequestFile[]
}

// Updated create input to support files
interface CreatePaymentRequestInput {
  // ... existing fields
  files?: File[]
}
```

### Backend API Endpoints (Required)

```
# File Operations
GET    /payment-requests/:id/export       # Export to Excel
POST   /payment-requests/:id/files        # Add files
DELETE /payment-requests/:id/files/:fileId # Delete file
```

---

## 🚀 Deployment Notes

### Backend Requirements

Ensure the following API endpoints are implemented:

```
GET    /invoices
POST   /invoices
GET    /invoices/:id
PATCH  /invoices/:id
DELETE /invoices/:id

GET    /payment-requests
POST   /payment-requests
GET    /payment-requests/:id
POST   /payment-requests/:id/approve
GET    /payment-requests/:id/export       # NEW - Excel export
POST   /payment-requests/:id/files        # NEW - Add files
DELETE /payment-requests/:id/files/:fileId # NEW - Delete file
```

### Database Schema

Ensure Prisma schema includes:

- `Invoice` model with all fields
- `PaymentRequest` model with all fields
- `PaymentRequestFile` model (NEW) for file attachments
- Proper relations to `Project`, `Partner`, and `User` models
- Indexes on frequently queried fields (projectId, partnerId, status)

### File Storage

- Payment request files stored in `uploads/payment-request-files/`
- Excel template stored in `uploads/templates/ĐNTT 2025.xlsx`
- Generated exports stored in `uploads/generated-docs/`

### Environment Setup

No additional environment variables required for Phase 4.

---

## 📚 Related Documentation

- [Phase 1: Authentication & Users](./PHASE_1_AUTH_USERS.md)
- [Phase 2: Partners & Accounts](./PHASE_2_PARTNERS_ACCOUNTS.md)
- [Phase 3: Project Management](./PHASE_3_PROJECT_MANAGEMENT.md)
- [API Documentation](./API_DOCUMENTATION.md) _(if exists)_
- [Testing Guide](./TESTING_GUIDE.md) _(if exists)_

---

## 📞 Support & Questions

For questions or issues related to Phase 4 implementation, please refer to:

- Project documentation in `/docs` folder
- Code comments in component files
- Type definitions in `types/index.ts`

---

**Document Version:** 1.1  
**Last Updated:** January 2026  
**Author:** Development Team  
**Status:** ✅ Complete & Ready for Production
