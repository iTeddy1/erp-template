/*
  Warnings:

  - You are about to drop the column `invoice_symbol` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `pdf_file` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `subtotal` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `tax` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `total` on the `invoices` table. All the data in the column will be lost.
  - You are about to drop the column `xml_file` on the `invoices` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "public"."invoices" DROP COLUMN "invoice_symbol",
DROP COLUMN "pdf_file",
DROP COLUMN "subtotal",
DROP COLUMN "tax",
DROP COLUMN "total",
DROP COLUMN "xml_file",
ADD COLUMN     "amount" DECIMAL,
ADD COLUMN     "attachment_url" TEXT,
ADD COLUMN     "total_amount" DECIMAL,
ADD COLUMN     "vat_amount" DECIMAL,
ADD COLUMN     "vat_rate" INTEGER;
