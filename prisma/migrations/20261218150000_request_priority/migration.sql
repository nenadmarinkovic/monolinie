-- CreateEnum
CREATE TYPE "RequestPriority" AS ENUM ('LOW', 'NORMAL', 'HIGH');

-- AlterTable
ALTER TABLE "request" ADD COLUMN "priority" "RequestPriority" NOT NULL DEFAULT 'NORMAL';
