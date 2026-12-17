import type { Metadata } from "next";
import Link from "next/link";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found · Monolinie",
};

export default function PortalNotFound() {
  return (
    <PortalPage
      title="Not found"
      description="This page doesn’t exist."
      actions={
        <Button asChild>
          <Link href="/portal">Go to overview</Link>
        </Button>
      }
    >
      <EmptyState>It may have been removed, or the link belongs to another account.</EmptyState>
    </PortalPage>
  );
}
