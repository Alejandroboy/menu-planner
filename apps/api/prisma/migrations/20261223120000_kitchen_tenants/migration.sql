-- CreateTable
CREATE TABLE "kitchens" (
    "id" SERIAL NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kitchens_pkey" PRIMARY KEY ("id")
);

INSERT INTO "kitchens" ("id", "name")
VALUES (
    1,
    COALESCE((SELECT "name" FROM "kitchen_settings" WHERE "id" = 1), 'Меню')
);

SELECT setval('kitchens_id_seq', (SELECT MAX(id) FROM "kitchens"));

-- AlterTable
ALTER TABLE "units" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "processing_types" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "suppliers" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "ingredients" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "recipes" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "menu_plans" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "users" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "invites" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "kitchen_settings" ADD COLUMN "kitchenId" INTEGER;
ALTER TABLE "audit_events" ADD COLUMN "kitchenId" INTEGER;

UPDATE "units" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "processing_types" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "suppliers" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "ingredients" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "recipes" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "menu_plans" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "users" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "invites" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "kitchen_settings" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;
UPDATE "audit_events" SET "kitchenId" = 1 WHERE "kitchenId" IS NULL;

INSERT INTO "kitchen_settings" ("id", "kitchenId")
SELECT 1, 1
WHERE NOT EXISTS (SELECT 1 FROM "kitchen_settings");

ALTER TABLE "units" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "processing_types" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "suppliers" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "ingredients" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "recipes" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "menu_plans" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "users" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "invites" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "kitchen_settings" ALTER COLUMN "kitchenId" SET NOT NULL;
ALTER TABLE "audit_events" ALTER COLUMN "kitchenId" SET NOT NULL;

DROP INDEX "units_name_key";
DROP INDEX "processing_types_name_key";
DROP INDEX "suppliers_name_key";

CREATE UNIQUE INDEX "units_kitchenId_name_key" ON "units"("kitchenId", "name");
CREATE UNIQUE INDEX "processing_types_kitchenId_name_key" ON "processing_types"("kitchenId", "name");
CREATE UNIQUE INDEX "suppliers_kitchenId_name_key" ON "suppliers"("kitchenId", "name");
CREATE UNIQUE INDEX "kitchen_settings_kitchenId_key" ON "kitchen_settings"("kitchenId");

CREATE INDEX "units_kitchenId_idx" ON "units"("kitchenId");
CREATE INDEX "processing_types_kitchenId_idx" ON "processing_types"("kitchenId");
CREATE INDEX "suppliers_kitchenId_idx" ON "suppliers"("kitchenId");
CREATE INDEX "ingredients_kitchenId_idx" ON "ingredients"("kitchenId");
CREATE INDEX "recipes_kitchenId_idx" ON "recipes"("kitchenId");
CREATE INDEX "menu_plans_kitchenId_idx" ON "menu_plans"("kitchenId");
CREATE INDEX "users_kitchenId_idx" ON "users"("kitchenId");
CREATE INDEX "invites_kitchenId_idx" ON "invites"("kitchenId");
CREATE INDEX "audit_events_kitchenId_idx" ON "audit_events"("kitchenId");

ALTER TABLE "units" ADD CONSTRAINT "units_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "processing_types" ADD CONSTRAINT "processing_types_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "suppliers" ADD CONSTRAINT "suppliers_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ingredients" ADD CONSTRAINT "ingredients_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "recipes" ADD CONSTRAINT "recipes_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "menu_plans" ADD CONSTRAINT "menu_plans_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "users" ADD CONSTRAINT "users_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "invites" ADD CONSTRAINT "invites_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "kitchen_settings" ADD CONSTRAINT "kitchen_settings_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "audit_events" ADD CONSTRAINT "audit_events_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE SEQUENCE "kitchen_settings_id_seq";
SELECT setval('kitchen_settings_id_seq', COALESCE((SELECT MAX(id) FROM "kitchen_settings"), 1));
ALTER TABLE "kitchen_settings" ALTER COLUMN "id" DROP DEFAULT;
ALTER TABLE "kitchen_settings" ALTER COLUMN "id" SET DEFAULT nextval('kitchen_settings_id_seq');
ALTER SEQUENCE "kitchen_settings_id_seq" OWNED BY "kitchen_settings"."id";
