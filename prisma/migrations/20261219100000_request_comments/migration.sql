-- AlterEnum
ALTER TYPE "NotificationKind" ADD VALUE 'REQUEST_COMMENT';

-- AlterEnum
ALTER TYPE "SeenSection" ADD VALUE 'WELCOME';

-- CreateTable
CREATE TABLE "request_comment" (
    "id" TEXT NOT NULL,
    "request_id" TEXT NOT NULL,
    "author_id" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "request_comment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "request_comment_request_id_created_at_idx" ON "request_comment"("request_id", "created_at");

-- AddForeignKey
ALTER TABLE "request_comment" ADD CONSTRAINT "request_comment_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "request"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_comment" ADD CONSTRAINT "request_comment_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable
ALTER TABLE "attachment" ADD COLUMN "comment_id" TEXT;

-- CreateIndex
CREATE INDEX "attachment_comment_id_idx" ON "attachment"("comment_id");

-- AddForeignKey
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_comment_id_fkey" FOREIGN KEY ("comment_id") REFERENCES "request_comment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Studio notes become comments
INSERT INTO "request_comment" ("id", "request_id", "author_id", "body", "created_at")
SELECT gen_random_uuid()::text, r."id", (SELECT u."id" FROM "user" u WHERE u."role" = 'ADMIN' ORDER BY u."created_at" LIMIT 1), r."reply", COALESCE(r."done_at", r."updated_at")
FROM "request" r
WHERE r."reply" IS NOT NULL;

-- AlterTable
ALTER TABLE "request" DROP COLUMN "reply";
