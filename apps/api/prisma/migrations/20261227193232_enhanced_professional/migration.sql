/*
  Warnings:

  - Added the required column `phone` to the `professionals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `type` to the `professionals` table without a default value. This is not possible if the table is not empty.
  - Added the required column `visible_name` to the `professionals` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ProfessionalType" AS ENUM ('PARTNER', 'INDIVIDUAL', 'LEGAL_ENTITY');

-- AlterTable
ALTER TABLE "professionals" ADD COLUMN     "phone" TEXT NOT NULL,
ADD COLUMN     "type" "ProfessionalType" NOT NULL,
ADD COLUMN     "visible_name" TEXT NOT NULL;
