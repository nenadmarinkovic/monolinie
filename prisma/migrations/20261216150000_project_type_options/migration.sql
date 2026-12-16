UPDATE "project" SET "type_other" = COALESCE("type_other", 'Mobile app') WHERE "type" = 'MOBILE_APP';
UPDATE "project" SET "type_other" = COALESCE("type_other", 'Design') WHERE "type" = 'DESIGN';
UPDATE "brief" SET "type_other" = COALESCE("type_other", 'Mobile app') WHERE "type" = 'MOBILE_APP';
UPDATE "brief" SET "type_other" = COALESCE("type_other", 'Design') WHERE "type" = 'DESIGN';

ALTER TYPE "ProjectType" RENAME TO "ProjectType_old";
CREATE TYPE "ProjectType" AS ENUM ('WEBSITE', 'SHOP', 'PLATFORM', 'OTHER');

ALTER TABLE "project" ALTER COLUMN "type" DROP DEFAULT;
ALTER TABLE "project" ALTER COLUMN "type" TYPE "ProjectType" USING (
  CASE "type"::text WHEN 'WEB_APP' THEN 'PLATFORM' WHEN 'MOBILE_APP' THEN 'OTHER' WHEN 'DESIGN' THEN 'OTHER' ELSE "type"::text END
)::"ProjectType";
ALTER TABLE "project" ALTER COLUMN "type" SET DEFAULT 'WEBSITE';

ALTER TABLE "brief" ALTER COLUMN "type" TYPE "ProjectType" USING (
  CASE "type"::text WHEN 'WEB_APP' THEN 'PLATFORM' WHEN 'MOBILE_APP' THEN 'OTHER' WHEN 'DESIGN' THEN 'OTHER' ELSE "type"::text END
)::"ProjectType";

DROP TYPE "ProjectType_old";
