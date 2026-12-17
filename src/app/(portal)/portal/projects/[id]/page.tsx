import type { Metadata } from "next";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { Conversation } from "@/components/portal/conversation";
import { type Detail, DetailList } from "@/components/portal/detail-list";
import { MilestoneEditor } from "@/components/portal/milestone-editor";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import { PortalPage } from "@/components/portal/page-header";
import { StartDate, StatusSelect } from "@/components/portal/project-controls";
import { StatusBadge } from "@/components/portal/status-badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { canEditProject, formatDate, MILESTONE, previewHost, progress, toDay, typeLabel } from "@/lib/project-meta";
import { getConversation } from "@/lib/messages";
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

async function Project({ params }: { params: PageProps<"/portal/projects/[id]">["params"] }) {
  const { id } = await params;
  const { user, project } = await getProject(id);
  const { done, total, percent } = progress(project.milestones);
  const admin = user.role === "ADMIN";
  const goals = project.goals?.split("\n").filter(Boolean) ?? [];

  const details: Detail[] = [
    {
      label: "Status",
      value: admin ? <StatusSelect projectId={project.id} status={project.status} /> : <StatusBadge status={project.status} />,
    },
    { label: "Type", value: typeLabel(project) },
    ...(admin
      ? [{ label: "Client", value: [project.client.name, project.client.company].filter(Boolean).join(", ") }]
      : []),
    {
      label: "Started",
      value: admin ? <StartDate projectId={project.id} day={toDay(project.startDate)} /> : formatDate(project.startDate),
      empty: "Not yet",
    },
    { label: "Deadline", value: formatDate(project.deadline), empty: "To be agreed" },
    { label: "Budget", value: project.budget, empty: "To be agreed" },
  ];

  return (
    <PortalPage
      title="Details"
      parent={{ href: "/portal/projects", label: "Projects" }}
      description={project.name}
      actions={
        (project.preview || canEditProject(user, project)) && (
          <>
            {project.preview && (
              <Button className="max-w-full shrink" asChild>
                <a
                  href={`https://${previewHost(project.preview)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open preview at ${previewHost(project.preview)} in a new tab`}
                >
                  <span className="truncate">{previewHost(project.preview)}</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
                </a>
              </Button>
            )}
            {canEditProject(user, project) && (
              <Button variant="outline" asChild>
                <Link href={`/portal/projects/${project.id}/edit`}>
                  <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} data-icon="inline-start" />
                  Edit project
                </Link>
              </Button>
            )}
          </>
        )
      }
      aside={<DetailList items={details} />}
    >
      <div className="flex flex-col gap-6">
        {project.status === "REQUESTED" && user.role === "CLIENT" && (
          <Alert role="status">
            <AlertTitle>Your brief has arrived.</AlertTitle>
            <AlertDescription>You’ll get a reply with questions or a first proposal.</AlertDescription>
          </Alert>
        )}

        {admin ? (
          <MilestoneEditor
            projectId={project.id}
            milestones={project.milestones.map(({ id, title, description, status, dueDate }) => ({
              id,
              title,
              description,
              status,
              dueDate: toDay(dueDate),
            }))}
          />
        ) : (
          <Card className="gap-6 py-6">
            <CardHeader className="px-6">
              <CardTitle className="flex items-baseline justify-between gap-4">
                Milestones
                {total > 0 && (
                  <span className="text-[15px] font-normal text-muted-foreground tabular-nums">
                    {done} of {total} done
                  </span>
                )}
              </CardTitle>
              {total > 0 && <Progress value={percent} className="mt-3" aria-label={`${percent}% complete`} />}
            </CardHeader>
            <CardContent className="px-6">
              {total === 0 ? (
                <p className="text-[15px] text-muted-foreground">Milestones are planned once the scope is agreed.</p>
              ) : (
                <ol className="flex flex-col">
                  {project.milestones.map((milestone, index) => {
                    const last = index === project.milestones.length - 1;
                    return (
                      <li key={milestone.id} className="relative flex gap-4 pb-6 last:pb-0">
                        {!last && <span aria-hidden className="absolute top-7 bottom-1 left-2.75 w-px bg-border" />}
                        <MilestoneIcon status={milestone.status} className="mt-0.5" />
                        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-[16px] font-medium sm:text-[17px]",
                                milestone.status === "UPCOMING" && "font-normal text-muted-foreground",
                              )}
                            >
                              {milestone.title}
                            </p>
                            {milestone.description && <p className="mt-1 text-[15px] text-muted-foreground">{milestone.description}</p>}
                          </div>
                          <p className="shrink-0 text-[15px] text-muted-foreground tabular-nums">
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
        )}

        <Suspense fallback={<Skeleton className="h-76 rounded-[20px]" />}>
          <Messages projectId={project.id} />
        </Suspense>

        <Card className="gap-5 py-6">
          <CardHeader className="px-6">
            <CardTitle>Brief</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-6 px-6">
            <p className="max-w-[68ch] text-[16px] sm:text-[17px] leading-relaxed whitespace-pre-line">{project.summary}</p>
            {goals.length > 0 && (
              <div>
                <p className="text-[15px] text-muted-foreground">Goals</p>
                <ul className="mt-2 flex flex-col gap-2 text-[16px] sm:text-[17px]">
                  {goals.map((goal) => (
                    <li key={goal} className="flex gap-3">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                      {goal}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PortalPage>
  );
}

async function Messages({ projectId }: { projectId: string }) {
  const { messages, unread } = await getConversation(projectId);
  return <Conversation projectId={projectId} messages={messages} unread={unread} />;
}

function ProjectSkeleton() {
  return (
    <div className="grid items-start gap-x-[clamp(40px,6vw,112px)] gap-y-8 lg:grid-cols-[minmax(280px,26rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-5 h-76 w-full rounded-[20px]" />
      </div>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-96 rounded-[20px]" />
        <Skeleton className="h-60 rounded-[20px]" />
      </div>
    </div>
  );
}
