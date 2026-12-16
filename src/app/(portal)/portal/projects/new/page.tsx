import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/portal/page-header";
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
      <PageHeader title="Start a new project" description="Tell us what you have in mind. Rough ideas are fine." />
      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_260px]">
        <Suspense fallback={<FormSkeleton />}>
          <ClientOnly />
        </Suspense>
        <aside className="flex flex-col gap-5 lg:sticky lg:top-6 lg:pt-2">
          <h2 className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">What happens next</h2>
          <ol className="flex flex-col gap-5">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-3.5">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border text-xs tabular-nums">
                  {index + 1}
                </span>
                <div className="text-sm leading-snug">
                  <p className="font-medium">{step.title}</p>
                  <p className="mt-0.5 text-muted-foreground">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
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
      <Skeleton className="h-[480px] rounded-xl" />
    </div>
  );
}
