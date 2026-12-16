import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/portal/page-header";
import { NewProjectForm } from "@/components/portal/new-project-form";
import { Skeleton } from "@/components/ui/skeleton";
import { BUDGETS } from "@/lib/briefs";
import { TYPE } from "@/lib/project-meta";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "New project · Monolinie",
};

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

export default function NewProjectPage() {
  return (
    <>
      <PageHeader
        title="Start a new project"
        description="Tell us what you have in mind. It appears in your projects straight away, and the studio gets back to you with questions or a first proposal."
      />
      <div className="mt-8">
        <Suspense fallback={<Skeleton className="h-96 max-w-2xl rounded-xl" />}>
          <ClientOnly />
        </Suspense>
      </div>
    </>
  );
}

async function ClientOnly() {
  const user = await requireUser();
  if (user.role !== "CLIENT") redirect("/portal/projects");
  return <NewProjectForm types={TYPES} budgets={BUDGETS} />;
}
