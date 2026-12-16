import type { Metadata } from "next";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, CircleIcon, Loading03Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { StatusBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { MilestoneStatus } from "@/generated/prisma/enums";
import { canEditProject, formatDate, MILESTONE, progress, TYPE } from "@/lib/project-meta";
import { getProject } from "@/lib/projects";
import { cn } from "cn";

export const metadata: Metadata = {
  title: "Project · Monolinie",
};

export default function ProjectPage({ params }: PageProps<"/portal/projects/[id]">) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <Project params={params} />
    </Suspense>
  );
}

const MILESTONE_ICON: Record<MilestoneStatus, { icon: typeof CircleIcon; className: string }> = {
  DONE: { icon: CheckmarkCircle02Icon, className: "text-foreground" },
  IN_PROGRESS: { icon: Loading03Icon, className: "text-foreground" },
  UPCOMING: { icon: CircleIcon, className: "text-muted-foreground/60" },
};

async function Project({ params }: { params: PageProps<"/portal/projects/[id]">["params"] }) {
  const { id } = await params;
  const { user, project } = await getProject(id);
  const { done, total, percent } = progress(project.milestones);
  const goals = project.goals?.split("\n").filter(Boolean) ?? [];

  const details = [
    { label: "Status", value: <StatusBadge status={project.status} /> },
    { label: "Type", value: TYPE[project.type] },
    ...(user.role === "ADMIN"
      ? [{ label: "Client", value: [project.client.name, project.client.company].filter(Boolean).join(", ") }]
      : []),
    { label: "Started", value: formatDate(project.startDate) ?? "Not yet" },
    { label: "Deadline", value: formatDate(project.deadline) ?? "To be agreed" },
    { label: "Budget", value: project.budget ?? "To be agreed" },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <p className="text-[13px] text-muted-foreground">{TYPE[project.type]}</p>
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
          <h1 className="font-serif text-[clamp(28px,2.6vw,38px)] leading-[1.15] tracking-[-0.02em]">{project.name}</h1>
          {canEditProject(user, project) && (
            <Button variant="outline" asChild>
              <Link href={`/portal/projects/${project.id}/edit`}>
                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} data-icon="inline-start" />
                Edit project
              </Link>
            </Button>
          )}
        </div>
        <p className="max-w-[62ch] text-[15px] leading-relaxed text-muted-foreground">{project.summary}</p>
      </div>

      {project.status === "REQUESTED" && user.role === "CLIENT" && (
        <div role="status" className="rounded-xl bg-muted/60 px-5 py-4 text-[14px] leading-relaxed">
          <p className="font-medium">We’ve got your brief.</p>
          <p className="mt-1 text-muted-foreground">
            The studio reads every brief and gets back to you with questions or a first proposal.
          </p>
        </div>
      )}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex flex-col gap-6">
          <Card className="gap-6 py-6">
            <CardHeader className="px-6">
              <CardTitle className="flex items-baseline justify-between gap-4">
                Milestones
                {total > 0 && (
                  <span className="text-[13px] font-normal text-muted-foreground tabular-nums">
                    {done} of {total} done
                  </span>
                )}
              </CardTitle>
              {total > 0 && <Progress value={percent} className="mt-3" aria-label={`${percent}% complete`} />}
            </CardHeader>
            <CardContent className="px-6">
              {total === 0 ? (
                <p className="text-[14px] text-muted-foreground">Milestones are planned once the scope is agreed.</p>
              ) : (
                <ol className="flex flex-col">
                  {project.milestones.map((milestone, index) => {
                    const { icon, className } = MILESTONE_ICON[milestone.status];
                    const last = index === project.milestones.length - 1;
                    return (
                      <li key={milestone.id} className="relative flex gap-4 pb-6 last:pb-0">
                        {!last && <span aria-hidden className="absolute top-7 bottom-1 left-2.75 w-px bg-border" />}
                        <HugeiconsIcon icon={icon} strokeWidth={1.8} className={cn("mt-0.5 size-6 shrink-0", className)} />
                        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-[15px] font-medium",
                                milestone.status === "UPCOMING" && "font-normal text-muted-foreground",
                              )}
                            >
                              {milestone.title}
                            </p>
                            {milestone.description && (
                              <p className="mt-1 text-[14px] text-muted-foreground">{milestone.description}</p>
                            )}
                          </div>
                          <p className="shrink-0 text-[13px] text-muted-foreground tabular-nums">
                            {milestone.status === "IN_PROGRESS" ? (
                              <span className="text-foreground">{MILESTONE.IN_PROGRESS}</span>
                            ) : (
                              formatDate(milestone.dueDate)
                            )}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>

          {goals.length > 0 && (
            <Card className="gap-4 py-6">
              <CardHeader className="px-6">
                <CardTitle>Goals</CardTitle>
              </CardHeader>
              <CardContent className="px-6">
                <ul className="flex flex-col gap-2 text-[15px]">
                  {goals.map((goal) => (
                    <li key={goal} className="flex gap-3">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                      {goal}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>

        <Card className="gap-4 py-6 lg:sticky lg:top-6">
          <CardHeader className="px-6">
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <dl className="flex flex-col divide-y divide-border text-[14px]">
              {details.map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ProjectSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    </div>
  );
}
