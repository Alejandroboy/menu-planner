-- AlterTable
ALTER TABLE "users" ADD COLUMN "email" VARCHAR(255);

UPDATE "users"
SET "email" = LOWER("username") || '@users.local'
WHERE "email" IS NULL OR "email" = '';

ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL;

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
