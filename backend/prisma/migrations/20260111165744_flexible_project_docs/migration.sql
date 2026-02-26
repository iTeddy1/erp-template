-- DropForeignKey
ALTER TABLE "public"."project_standard_docs" DROP CONSTRAINT "project_standard_docs_standard_doc_id_fkey";

-- AlterTable
ALTER TABLE "public"."project_standard_docs" ADD COLUMN     "content" VARCHAR,
ADD COLUMN     "display_order" VARCHAR,
ADD COLUMN     "is_phase_header" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "phase_label" VARCHAR,
ADD COLUMN     "sort_order" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "template_url" TEXT,
ALTER COLUMN "standard_doc_id" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."project_standard_docs" ADD CONSTRAINT "project_standard_docs_standard_doc_id_fkey" FOREIGN KEY ("standard_doc_id") REFERENCES "public"."standard_docs"("id") ON DELETE SET NULL ON UPDATE CASCADE;
