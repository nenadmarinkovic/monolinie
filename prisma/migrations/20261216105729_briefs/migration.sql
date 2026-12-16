-- CreateTable
CREATE TABLE "brief" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "company" TEXT,
    "project_name" TEXT NOT NULL,
    "type" "ProjectType" NOT NULL,
    "summary" TEXT NOT NULL,
    "goals" TEXT,
    "budget" TEXT,
    "deadline" TIMESTAMP(3),
    "ip_address" TEXT,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "confirmed_at" TIMESTAMP(3),
    "project_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "brief_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "brief_token_hash_key" ON "brief"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "brief_project_id_key" ON "brief"("project_id");

-- CreateIndex
CREATE INDEX "brief_email_created_at_idx" ON "brief"("email", "created_at");

-- CreateIndex
CREATE INDEX "brief_ip_address_created_at_idx" ON "brief"("ip_address", "created_at");

-- AddForeignKey
ALTER TABLE "brief" ADD CONSTRAINT "brief_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE SET NULL ON UPDATE CASCADE;
