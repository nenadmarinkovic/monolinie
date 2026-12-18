-- AlterEnum
ALTER TYPE "NotificationKind" ADD VALUE 'REQUEST_STARTED';
ALTER TYPE "NotificationKind" ADD VALUE 'PAYMENT';
ALTER TYPE "NotificationKind" ADD VALUE 'ACCEPTED';

-- AlterTable
ALTER TABLE "project" ADD COLUMN "price" INTEGER,
ADD COLUMN "proposal" TEXT,
ADD COLUMN "proposal_at" TIMESTAMP(3),
ADD COLUMN "accepted_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "request" ADD COLUMN "reply" TEXT;

-- AlterTable
ALTER TABLE "invoice" ADD COLUMN "description" TEXT,
ADD COLUMN "reported_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "activity" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "kind" "NotificationKind" NOT NULL,
    "subject" TEXT,
    "status" TEXT,
    "actor" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "activity_project_id_created_at_idx" ON "activity"("project_id", "created_at");

-- AddForeignKey
ALTER TABLE "activity" ADD CONSTRAINT "activity_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
