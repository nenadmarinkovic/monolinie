import type { Metadata } from "next";
import { Suspense } from "react";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { EmptyState, PageHeader } from "@/components/portal/page-header";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Overview · Monolinie",
};

export default function OverviewPage() {
  return (
    <>
      <PageHeader
        title="Overview"
        description="Everything happening across your projects."
        action={
          <Suspense>
            <ClientAction />
          </Suspense>
        }
      />
      <EmptyState>Your projects, requests and invoices will show up here.</EmptyState>
    </>
  );
}

async function ClientAction() {
  const user = await getCurrentUser();
  return user?.role === "CLIENT" ? <NewProjectButton /> : null;
}
