-- AlterEnum
ALTER TYPE "NotificationKind" ADD VALUE 'DECLINED';
ALTER TYPE "NotificationKind" ADD VALUE 'PROPOSAL_UPDATED';
ALTER TYPE "NotificationKind" ADD VALUE 'BRIEF_EDITED';
ALTER TYPE "NotificationKind" ADD VALUE 'REQUEST_EDITED';
ALTER TYPE "NotificationKind" ADD VALUE 'REQUEST_DELETED';
ALTER TYPE "NotificationKind" ADD VALUE 'PAYMENT_MISSING';

-- AlterTable
ALTER TABLE "project" ADD COLUMN "declined_at" TIMESTAMP(3),
ADD COLUMN "status_note" TEXT,
ADD COLUMN "wish" TIMESTAMP(3);

UPDATE "project" SET "wish" = "deadline";
UPDATE "project" SET "deadline" = NULL WHERE "price" IS NULL AND "proposal" IS NULL AND "status" IN ('REQUESTED', 'PROPOSAL');
