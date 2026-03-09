-- DropIndex
DROP INDEX "MenuItem_categoryId_isAvailable_idx";

-- AlterTable
ALTER TABLE "MenuItem" ADD COLUMN     "isVeg" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "MenuItem_categoryId_isAvailable_isVeg_idx" ON "MenuItem"("categoryId", "isAvailable", "isVeg");
