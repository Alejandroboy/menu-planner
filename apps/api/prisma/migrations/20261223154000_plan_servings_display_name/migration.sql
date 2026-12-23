-- AlterTable
ALTER TABLE "menu_plans" ADD COLUMN "defaultServings" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "users" ADD COLUMN "displayName" VARCHAR(80);
