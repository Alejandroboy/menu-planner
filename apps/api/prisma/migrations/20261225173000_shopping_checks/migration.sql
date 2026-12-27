-- CreateTable
CREATE TABLE "shopping_checks" (
    "id" SERIAL NOT NULL,
    "kitchenId" INTEGER NOT NULL,
    "scope" VARCHAR(120) NOT NULL,
    "itemName" VARCHAR(100) NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "shopping_checks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "shopping_checks_kitchenId_scope_itemName_key" ON "shopping_checks"("kitchenId", "scope", "itemName");

-- CreateIndex
CREATE INDEX "shopping_checks_kitchenId_scope_idx" ON "shopping_checks"("kitchenId", "scope");

-- AddForeignKey
ALTER TABLE "shopping_checks" ADD CONSTRAINT "shopping_checks_kitchenId_fkey" FOREIGN KEY ("kitchenId") REFERENCES "kitchens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
