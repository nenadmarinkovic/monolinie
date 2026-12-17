-- CreateEnum
CREATE TYPE "SeenSection" AS ENUM ('PROJECTS', 'REQUESTS', 'INVOICES');

-- AlterTable
ALTER TABLE "project" ADD COLUMN     "status_at" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "request" ADD COLUMN     "done_at" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "seen" (
    "user_id" TEXT NOT NULL,
    "section" "SeenSection" NOT NULL,
    "seen_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "seen_pkey" PRIMARY KEY ("user_id","section")
);

-- AddForeignKey
ALTER TABLE "seen" ADD CONSTRAINT "seen_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;


INSERT INTO "seen" ("user_id", "section", "seen_at")
SELECT "user"."id", "section", NOW() AT TIME ZONE 'UTC'
FROM "user" CROSS JOIN UNNEST(ENUM_RANGE(NULL::"SeenSection")) AS "section";
