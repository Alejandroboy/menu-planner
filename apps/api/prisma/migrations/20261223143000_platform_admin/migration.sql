-- AlterTable
ALTER TABLE "users" ADD COLUMN "platformAdmin" BOOLEAN NOT NULL DEFAULT false;

UPDATE "users"
SET "platformAdmin" = true
WHERE "id" = (
  SELECT "id"
  FROM "users"
  WHERE "kitchenId" = 1 AND "role" = 'ADMIN'
  ORDER BY "id" ASC
  LIMIT 1
);
