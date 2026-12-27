-- CreateTable
CREATE TABLE "trips" (
    "id" SERIAL NOT NULL,
    "kitchenId" INTEGER NOT NULL,
    "name" VARCHAR(255) NOT NULL,
    "startDate" DATE NOT NULL,
    "endDate" DATE NOT NULL,
    "servings" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "menu_plans" ADD COLUMN "tripId" INTEGER;

-- CreateIndex
CREATE INDEX "trips_kitchenId_idx" ON "trips"("kitchenId");

-- CreateIndex
CREATE INDEX "menu_plans_tripId_idx" ON "menu_plans"("tripId");

-- AddForeignKey
ALTER TABLE "trips" ADD CONSTRAINT "trips_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menu_plans" ADD CONSTRAINT "menu_plans_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "trips"("id") ON DELETE SET NULL ON UPDATE CASCADE;
