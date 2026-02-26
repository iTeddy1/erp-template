-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MANAGER', 'ACCOUNTANT', 'STAFF');

-- Add new role column with default value
ALTER TABLE "users" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'STAFF';

-- Migrate existing role data based on role table codes
-- (Update users to have appropriate role based on their linked role)
UPDATE "users" u
SET "role" = CASE 
    WHEN r.code = 'ADMIN' THEN 'ADMIN'::"UserRole"
    WHEN r.code = 'MANAGER' THEN 'MANAGER'::"UserRole"
    WHEN r.code = 'ACCOUNTANT' THEN 'ACCOUNTANT'::"UserRole"
    ELSE 'STAFF'::"UserRole"
END
FROM "roles" r
WHERE u.role_id = r.id;

-- Drop the foreign key constraint
ALTER TABLE "users" DROP CONSTRAINT IF EXISTS "users_role_id_fkey";

-- Drop the roleId column
ALTER TABLE "users" DROP COLUMN IF EXISTS "role_id";

-- Drop the roles table (now deprecated)
DROP TABLE IF EXISTS "roles";
