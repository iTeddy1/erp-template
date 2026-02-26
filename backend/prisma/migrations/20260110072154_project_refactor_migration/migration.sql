-- CreateEnum
CREATE TYPE "public"."PartnerType" AS ENUM ('SUPPLIER', 'INVESTOR');

-- CreateEnum
CREATE TYPE "public"."AccountType" AS ENUM ('BANK', 'TREASURY');

-- CreateEnum
CREATE TYPE "public"."InvoiceDirection" AS ENUM ('IN', 'OUT');

-- CreateEnum
CREATE TYPE "public"."InvoiceStatus" AS ENUM ('VALID', 'CANCELLED', 'REPLACED');

-- CreateEnum
CREATE TYPE "public"."PaymentRequestStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "public"."projects" (
    "id" UUID NOT NULL,
    "code" VARCHAR NOT NULL,
    "name" VARCHAR NOT NULL,
    "total_value" DECIMAL,
    "start_date" DATE,
    "end_date" DATE,
    "status" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3),
    "investor_id" UUID,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_phases" (
    "id" UUID NOT NULL,
    "code" VARCHAR,
    "name" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "project_id" UUID NOT NULL,

    CONSTRAINT "project_phases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_phase_docs" (
    "id" TEXT NOT NULL,
    "project_id" UUID,
    "phase_id" UUID,
    "name" VARCHAR,
    "file_path" TEXT,
    "file_type" VARCHAR,
    "description" TEXT,
    "status" VARCHAR,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_phase_docs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."partners" (
    "id" UUID NOT NULL,
    "name" VARCHAR,
    "tax_code" VARCHAR,
    "address" TEXT,
    "type" "public"."PartnerType",
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "representative_name" VARCHAR,
    "representative_position" VARCHAR,

    CONSTRAINT "partners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."partner_accounts" (
    "id" UUID NOT NULL,
    "partner_id" UUID,
    "account_type" "public"."AccountType",
    "bank_name" VARCHAR,
    "account_number" VARCHAR,
    "account_holder" VARCHAR,
    "branch" VARCHAR,
    "is_active" BOOLEAN,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "partner_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."invoices" (
    "id" UUID NOT NULL,
    "partner_id" UUID,
    "project_id" UUID,
    "invoice_number" VARCHAR,
    "invoice_symbol" VARCHAR,
    "issue_date" DATE,
    "subtotal" DECIMAL,
    "tax" DECIMAL,
    "total" DECIMAL,
    "direction" "public"."InvoiceDirection",
    "status" "public"."InvoiceStatus",
    "xml_file" TEXT,
    "pdf_file" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invoices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."payment_requests" (
    "id" UUID NOT NULL,
    "project_id" UUID,
    "partner_id" UUID,
    "amount" DECIMAL,
    "content" TEXT,
    "status" "public"."PaymentRequestStatus",
    "approved_at" TIMESTAMP(3),
    "approved_by" UUID,
    "created_by" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payment_requests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."roles" (
    "id" UUID NOT NULL,
    "code" VARCHAR,
    "name" VARCHAR,

    CONSTRAINT "roles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."users" (
    "id" UUID NOT NULL,
    "name" VARCHAR,
    "email" VARCHAR,
    "password" VARCHAR,
    "role_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tasks" (
    "id" UUID NOT NULL,
    "project_id" UUID,
    "assigned_to" UUID,
    "title" VARCHAR,
    "progress" INTEGER,
    "status" VARCHAR,
    "deadline" DATE,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."audit_logs" (
    "id" UUID NOT NULL,
    "user_id" UUID,
    "entity" VARCHAR,
    "entity_id" UUID,
    "action" VARCHAR,
    "details" TEXT,
    "ip_address" VARCHAR,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."standard_docs" (
    "id" UUID NOT NULL,
    "phase_label" VARCHAR,
    "content" VARCHAR NOT NULL,
    "is_phase_header" BOOLEAN NOT NULL DEFAULT false,
    "excel_row" INTEGER NOT NULL,
    "display_order" VARCHAR,
    "template_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "standard_docs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."project_standard_docs" (
    "id" UUID NOT NULL,
    "project_id" UUID NOT NULL,
    "standard_doc_id" UUID NOT NULL,
    "doc_number" VARCHAR,
    "signed_date" DATE,
    "signer" VARCHAR,
    "generated_doc_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_standard_docs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projects_code_key" ON "public"."projects"("code");

-- CreateIndex
CREATE UNIQUE INDEX "project_phases_project_id_code_key" ON "public"."project_phases"("project_id", "code");

-- CreateIndex
CREATE UNIQUE INDEX "roles_code_key" ON "public"."roles"("code");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "standard_docs_excel_row_key" ON "public"."standard_docs"("excel_row");

-- CreateIndex
CREATE UNIQUE INDEX "project_standard_docs_project_id_standard_doc_id_key" ON "public"."project_standard_docs"("project_id", "standard_doc_id");

-- AddForeignKey
ALTER TABLE "public"."projects" ADD CONSTRAINT "projects_investor_id_fkey" FOREIGN KEY ("investor_id") REFERENCES "public"."partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_phases" ADD CONSTRAINT "project_phases_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_phase_docs" ADD CONSTRAINT "project_phase_docs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_phase_docs" ADD CONSTRAINT "project_phase_docs_phase_id_fkey" FOREIGN KEY ("phase_id") REFERENCES "public"."project_phases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."partner_accounts" ADD CONSTRAINT "partner_accounts_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_requests" ADD CONSTRAINT "payment_requests_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_requests" ADD CONSTRAINT "payment_requests_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_requests" ADD CONSTRAINT "payment_requests_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_requests" ADD CONSTRAINT "payment_requests_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."users" ADD CONSTRAINT "users_role_id_fkey" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tasks" ADD CONSTRAINT "tasks_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tasks" ADD CONSTRAINT "tasks_assigned_to_fkey" FOREIGN KEY ("assigned_to") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_standard_docs" ADD CONSTRAINT "project_standard_docs_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."project_standard_docs" ADD CONSTRAINT "project_standard_docs_standard_doc_id_fkey" FOREIGN KEY ("standard_doc_id") REFERENCES "public"."standard_docs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
