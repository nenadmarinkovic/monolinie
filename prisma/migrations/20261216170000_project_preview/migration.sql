-- AlterTable
ALTER TABLE "project" ADD COLUMN     "preview" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "project_preview_key" ON "project"("preview");
