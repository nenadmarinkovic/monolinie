import type { Metadata } from "next";
import Link from "next/link";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { getText } from "@/lib/lang";
import { NOT_FOUND } from "@/text/common";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(NOT_FOUND)).title };
}

export default async function PortalNotFound() {
  const t = await getText(NOT_FOUND);

  return (
    <PortalPage
      title={t.portalTitle}
      description={t.heading}
      actions={
        <Button asChild>
          <Link href="/portal">{t.overview}</Link>
        </Button>
      }
    >
      <EmptyState icon={Search01Icon}>{t.portalDetail}</EmptyState>
    </PortalPage>
  );
}
