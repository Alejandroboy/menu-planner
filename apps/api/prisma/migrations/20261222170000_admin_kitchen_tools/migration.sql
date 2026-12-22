-- CreateEnum
CREATE TYPE "yield_kind" AS ENUM ('NONE', 'BOIL', 'FRY', 'BAKE');

-- AlterEnum
ALTER TYPE "meal_type" ADD VALUE 'SNACK';

-- AlterTable
ALTER TABLE "processing_types" ADD COLUMN "yieldKind" "yield_kind" NOT NULL DEFAULT 'NONE';

UPDATE "processing_types" SET "yieldKind" = 'BOIL' WHERE id = 1;
UPDATE "processing_types" SET "yieldKind" = 'FRY' WHERE id = 2;
UPDATE "processing_types" SET "yieldKind" = 'BAKE' WHERE id = 3;
UPDATE "processing_types" SET "yieldKind" = 'NONE' WHERE id = 4;

-- CreateTable
CREATE TABLE "suppliers" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "note" VARCHAR(255),

    CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "suppliers_name_key" ON "suppliers"("name");

-- AlterTable
ALTER TABLE "ingredients" ADD COLUMN "supplierId" INTEGER;
ALTER TABLE "ingredients" ADD COLUMN "packName" VARCHAR(50);
ALTER TABLE "ingredients" ADD COLUMN "packSize" DOUBLE PRECISION;

ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_supplierId_fkey" FOREIGN KEY ("supplierId") REFERENCES "suppliers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "menu_plans" ADD COLUMN "archived" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "invites" (
    "id" SERIAL NOT NULL,
    "tokenHash" VARCHAR(64) NOT NULL,
    "role" "user_role" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" INTEGER,

    CONSTRAINT "invites_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "invites_tokenHash_key" ON "invites"("tokenHash");
CREATE INDEX "invites_expiresAt_idx" ON "invites"("expiresAt");

ALTER TABLE "invites" ADD CONSTRAINT "invites_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- CreateTable
CREATE TABLE "kitchen_settings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "name" VARCHAR(80) NOT NULL DEFAULT 'Меню',
    "weekStartsOn" INTEGER NOT NULL DEFAULT 1,
    "catalogPublic" BOOLEAN NOT NULL DEFAULT false,
    "breakfastLabel" VARCHAR(40) NOT NULL DEFAULT 'Завтрак',
    "lunchLabel" VARCHAR(40) NOT NULL DEFAULT 'Обед',
    "dinnerLabel" VARCHAR(40) NOT NULL DEFAULT 'Ужин',
    "snackLabel" VARCHAR(40) NOT NULL DEFAULT 'Перекус',
    "snackEnabled" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "kitchen_settings_pkey" PRIMARY KEY ("id")
);

INSERT INTO "kitchen_settings" ("id") VALUES (1);
