-- CreateTable for Payment Request Files
CREATE TABLE IF NOT EXISTS "public"."payment_request_files" (
    "id" UUID NOT NULL,
    "payment_request_id" UUID NOT NULL,
    "file_name" VARCHAR NOT NULL,
    "file_path" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_request_files_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "public"."payment_request_files" ADD CONSTRAINT "payment_request_files_payment_request_id_fkey" FOREIGN KEY ("payment_request_id") REFERENCES "public"."payment_requests"("id") ON DELETE CASCADE ON UPDATE CASCADE;
