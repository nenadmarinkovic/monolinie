import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { NextSteps } from "@/components/portal/next-steps";
import { PortalPage } from "@/components/portal/page-header";
import { ProjectForm } from "@/components/portal/project-form";
import { Skeleton } from "@/components/ui/skeleton";
import { BUDGETS } from "@/lib/briefs";
import { TYPE } from "@/lib/project-meta";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "New project · Monolinie",
};

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

const STEPS = [
  { title: "Your brief arrives", detail: "The project shows up in your list as Requested." },
  { title: "We read it", detail: "And get back to you with questions or a first proposal." },
  { title: "We agree on scope", detail: "Budget, timeline and milestones, together." },
  { title: "Work starts", detail: "Follow progress and give feedback right here." },
];

export default function NewProjectPage() {
  return (
    <>
      <PortalPage
        title="Start a new project"
        description="Tell us what you have in mind. Rough ideas are fine, and you can edit the brief until the scope is agreed."
        narrow
        aside={<NextSteps steps={STEPS} />}
      >
        <Suspense fallback={<FormSkeleton />}>
          <ClientOnly />
        </Suspense>
      </PortalPage>
    </>
  );
}

async function ClientOnly() {
  const user = await requireUser();
  if (user.role !== "CLIENT") redirect("/portal/projects");
  return <ProjectForm types={TYPES} budgets={BUDGETS} />;
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-[480px] rounded-[20px]" />
    </div>
  );
}
