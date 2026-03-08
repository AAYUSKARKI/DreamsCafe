/*
  Warnings:

  - You are about to drop the column `resetPasswordToken` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `resetPasswordTokenExpiresAt` on the `User` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "User_resetPasswordToken_key";

-- AlterTable
ALTER TABLE "RefreshToken" ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 1;

-- AlterTable
ALTER TABLE "User" DROP COLUMN "resetPasswordToken",
DROP COLUMN "resetPasswordTokenExpiresAt",
ADD COLUMN     "authVersion" INTEGER NOT NULL DEFAULT 1;

-- CreateIndex
CREATE INDEX "User_id_isActive_deletedAt_authVersion_idx" ON "User"("id", "isActive", "deletedAt", "authVersion");
