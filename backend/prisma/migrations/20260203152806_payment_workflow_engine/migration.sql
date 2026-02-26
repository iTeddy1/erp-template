/*
  Warnings:

  - The values [VALID,REPLACED] on the enum `InvoiceStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [APPROVED] on the enum `PaymentRequestStatus` will be removed. If these variants are still used in the database, this will fail.
  - Made the column `partner_id` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `project_id` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `invoice_number` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `issue_date` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `direction` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `status` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `amount` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `total_amount` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vat_amount` on table `invoices` required. This step will fail if there are existing NULL values in that column.
  - Made the column `vat_rate` on table `invoices` required. This step will fail if there are existing NULL values in that column.

*/
-- CreateEnum
CREATE TYPE "public"."PaymentMethod" AS ENUM ('TRANSFER', 'CASH');

-- AlterEnum
BEGIN;
CREATE TYPE "public"."InvoiceStatus_new" AS ENUM ('DRAFT', 'PENDING', 'PAID', 'CANCELLED');
ALTER TABLE "public"."invoices" ALTER COLUMN "status" TYPE "public"."InvoiceStatus_new" USING ("status"::text::"public"."InvoiceStatus_new");
ALTER TYPE "public"."InvoiceStatus" RENAME TO "InvoiceStatus_old";
ALTER TYPE "public"."InvoiceStatus_new" RENAME TO "InvoiceStatus";
DROP TYPE "public"."InvoiceStatus_old";
COMMIT;

-- AlterEnum
ALTER TYPE "public"."PartnerType" ADD VALUE 'CONTRACTOR';

-- AlterEnum
BEGIN;
CREATE TYPE "public"."PaymentRequestStatus_new" AS ENUM ('DRAFT', 'SUBMITTED', 'MANAGER_APPROVED', 'ACCOUNTANT_APPROVED', 'DIRECTOR_APPROVED', 'REJECTED', 'PAID');
ALTER TABLE "public"."payment_requests" ALTER COLUMN "status" TYPE "public"."PaymentRequestStatus_new" USING ("status"::text::"public"."PaymentRequestStatus_new");
ALTER TYPE "public"."PaymentRequestStatus" RENAME TO "PaymentRequestStatus_old";
ALTER TYPE "public"."PaymentRequestStatus_new" RENAME TO "PaymentRequestStatus";
DROP TYPE "public"."PaymentRequestStatus_old";
COMMIT;

-- DropForeignKey
ALTER TABLE "public"."invoices" DROP CONSTRAINT "invoices_partner_id_fkey";

-- DropForeignKey
ALTER TABLE "public"."invoices" DROP CONSTRAINT "invoices_project_id_fkey";

-- AlterTable
ALTER TABLE "public"."invoices" ALTER COLUMN "partner_id" SET NOT NULL,
ALTER COLUMN "project_id" SET NOT NULL,
ALTER COLUMN "invoice_number" SET NOT NULL,
ALTER COLUMN "issue_date" SET NOT NULL,
ALTER COLUMN "direction" SET NOT NULL,
ALTER COLUMN "status" SET NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'DRAFT',
ALTER COLUMN "amount" SET NOT NULL,
ALTER COLUMN "total_amount" SET NOT NULL,
ALTER COLUMN "vat_amount" SET NOT NULL,
ALTER COLUMN "vat_rate" SET NOT NULL;

-- AlterTable
ALTER TABLE "public"."payment_requests" ADD COLUMN     "invoice_id" UUID,
ADD COLUMN     "payment_method" "public"."PaymentMethod",
ADD COLUMN     "rejection_reason" TEXT;

-- AlterTable
ALTER TABLE "public"."projects" ADD COLUMN     "contractor_id" UUID;

-- AlterTable
ALTER TABLE "public"."users" ADD COLUMN     "department" VARCHAR;

-- CreateTable
CREATE TABLE "public"."payment_request_logs" (
    "id" UUID NOT NULL,
    "payment_request_id" UUID NOT NULL,
    "user_id" UUID,
    "action" VARCHAR NOT NULL,
    "from_status" VARCHAR,
    "to_status" VARCHAR,
    "note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_request_logs_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."projects" ADD CONSTRAINT "projects_contractor_id_fkey" FOREIGN KEY ("contractor_id") REFERENCES "public"."partners"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_partner_id_fkey" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."invoices" ADD CONSTRAINT "invoices_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_requests" ADD CONSTRAINT "payment_requests_invoice_id_fkey" FOREIGN KEY ("invoice_id") REFERENCES "public"."invoices"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_request_logs" ADD CONSTRAINT "payment_request_logs_payment_request_id_fkey" FOREIGN KEY ("payment_request_id") REFERENCES "public"."payment_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payment_request_logs" ADD CONSTRAINT "payment_request_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
