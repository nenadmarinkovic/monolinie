import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { StatusBadge } from "@/components/portal/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { MILESTONE, formatDate, progress, typeLabel } from "@/lib/project-meta";
import { getOverview } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { cn } from "cn";

export const metadata: Metadata = {
  title: "Overview · Monolinie",
};

type Overview = Awaited<ReturnType<typeof getOverview>>;

export default function OverviewPage() {
  return (
    <PortalPage
      title="Overview"
      description={
        <Suspense>
          <Statement />
        </Suspense>
      }
      actions={
        <Suspense>
          <ClientAction />
        </Suspense>
      }
    >
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewBody />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction() {
  const user = await getCurrentUser();
  return user?.role === "CLIENT" ? <NewProjectButton /> : null;
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

function count(n: number, noun: string) {
  return `${WORDS[n] ?? n} ${n === 1 ? noun : `${noun}s`}`;
}

function list(parts: string[]) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

function greeting(timeZone: string | null) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: timeZone ?? "Europe/Vienna" }).format(new Date()));
  if (hour < 5) return "Good evening";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function tally(projects: Overview["projects"], status: ProjectStatus[]) {
  return projects.filter((project) => status.includes(project.status)).length;
}

function summary({ user, projects }: Overview) {
  if (projects.length === 0) {
    return user.role === "CLIENT" ? "Start your first project and follow it here, from brief to launch." : "No projects yet.";
  }

  const active = tally(projects, ["ACTIVE"]);
  const review = tally(projects, ["REVIEW"]);
  const requested = tally(projects, ["REQUESTED"]);
  const proposal = tally(projects, ["PROPOSAL"]);
  const parts: string[] = [];

  if (user.role === "ADMIN") {
    if (requested) parts.push(`${count(requested, "new request")} to answer`);
    if (active) parts.push(`${count(active, "project")} in progress`);
    if (review) parts.push(`${WORDS[review] ?? review} with ${review === 1 ? "a client" : "clients"} for review`);
    if (proposal) parts.push(`${count(proposal, "proposal")} out`);
  } else {
    if (review) parts.push(`${count(review, "project")} ready for your review`);
    if (active) parts.push(`${count(active, "project")} in progress`);
    if (proposal) parts.push(`${count(proposal, "proposal")} to look at`);
    if (requested) parts.push(`${count(requested, "brief")} with the studio`);
  }

  if (parts.length === 0) return "Everything is wrapped up for now.";
  return `You have ${list(parts)}.`;
}

async function Statement() {
  const overview = await getOverview();
  const firstName = overview.user.name.split(" ")[0];
  return (
    <>
      <span className="text-muted-foreground">
        {greeting(overview.user.timeZone)}
        {firstName && `, ${firstName}`}.
      </span>{" "}
      {summary(overview)}
    </>
  );
}

function client(project: Overview["projects"][number]) {
  return project.client.company ?? project.client.name;
}

async function OverviewBody() {
  const { user, projects } = await getOverview();

  if (projects.length === 0) {
    return (
      <EmptyState>
        {user.role === "CLIENT" ? (
          <div className="flex flex-col items-center gap-4">
            <p>Your projects, milestones and progress will show up here.</p>
            <NewProjectButton variant="outline" />
          </div>
        ) : (
          "Projects will show up here once clients send a brief."
        )}
      </EmptyState>
    );
  }

  const open = projects.filter((project) => project.status !== "COMPLETED");
  const milestones = projects.flatMap((project) => project.milestones);
  const { done, total, percent } = progress(milestones);
  const nextDeadline = open
    .filter((project) => project.deadline)
    .sort((a, b) => a.deadline!.getTime() - b.deadline!.getTime())[0];

  const upcoming = open
    .flatMap((project) =>
      project.milestones.filter((milestone) => milestone.status !== "DONE").map((milestone) => ({ ...milestone, project })),
    )
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "IN_PROGRESS" ? -1 : 1;
      return (a.dueDate?.getTime() ?? Infinity) - (b.dueDate?.getTime() ?? Infinity);
    })
    .slice(0, 5);

  const stats = [
    { label: "Open projects", value: open.length, note: `${projects.length - open.length} completed` },
    { label: "In review", value: tally(projects, ["REVIEW"]), note: user.role === "CLIENT" ? "Waiting for you" : "With clients" },
    { label: "Milestones done", value: total ? `${done}/${total}` : "–", note: total ? `${percent}% overall` : "Not planned yet" },
    {
      label: "Next deadline",
      value: nextDeadline ? formatDate(nextDeadline.deadline) : "–",
      note: nextDeadline ? nextDeadline.name : "None set",
    },
  ];

  return (
    <div className="@container flex flex-col gap-6">
      <dl className="grid grid-cols-2 gap-4 @3xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} size="sm" className="gap-2 px-5 py-5">
            <dt className="text-[14px] text-muted-foreground @md:text-[15px]">{stat.label}</dt>
            <dd className="flex flex-col gap-1">
              <span className="text-[1.25rem] leading-[1.2] tracking-[-0.02em] whitespace-nowrap tabular-nums @md:text-[1.6875rem] @lg:text-[1.875rem] @3xl:text-[1.4375rem] @4xl:text-[1.75rem]">{stat.value}</span>
              <span className="truncate text-[14px] text-muted-foreground @md:text-[15px]">{stat.note}</span>
            </dd>
          </Card>
        ))}
      </dl>

      <Card className="gap-5 py-6">
        <CardHeader className="px-6">
          <CardTitle>Coming up</CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          {upcoming.length === 0 ? (
            <p className="text-[15px] text-muted-foreground">No open milestones. New ones appear here as soon as they’re planned.</p>
          ) : (
            <ul className="-my-3 flex flex-col divide-y divide-border">
              {upcoming.map((milestone) => (
                <li key={milestone.id}>
                  <Link
                    href={`/portal/projects/${milestone.project.id}`}
                    className="group flex items-baseline justify-between gap-6 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] font-medium @md:text-[17px] transition-opacity group-hover:opacity-70">{milestone.title}</span>
                      <span className="mt-0.5 block truncate text-[14px] text-muted-foreground @md:text-[15px]">
                        {milestone.project.name}
                        {user.role === "ADMIN" && ` · ${client(milestone.project)}`}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-[14px] tabular-nums @md:text-[15px]",
                        milestone.status === "IN_PROGRESS" ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {milestone.status === "IN_PROGRESS" ? MILESTONE.IN_PROGRESS : (formatDate(milestone.dueDate) ?? MILESTONE.UPCOMING)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card className="gap-5 py-6">
        <CardHeader className="px-6">
          <CardTitle className="flex items-baseline justify-between gap-4">
            Recent projects
            <Link
              href="/portal/projects"
              className="group inline-flex items-center gap-1.5 text-[15px] font-normal text-muted-foreground transition-colors hover:text-foreground"
            >
              All projects
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.8}
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          <ul className="@container -my-3 flex flex-col divide-y divide-border">
            {projects.slice(0, 4).map((project) => {
              const stage = progress(project.milestones);
              return (
                <li key={project.id}>
                  <Link
                    href={`/portal/projects/${project.id}`}
                    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring @lg:grid-cols-[minmax(0,1fr)_8rem_7.25rem]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] font-medium @md:text-[17px] transition-opacity group-hover:opacity-70">{project.name}</span>
                      <span className="mt-0.5 block truncate text-[14px] text-muted-foreground @md:text-[15px]">
                        {typeLabel(project)}
                        {user.role === "ADMIN" && ` · ${client(project)}`} · Updated {formatDate(project.updatedAt)}
                      </span>
                    </span>
                    <span className="hidden flex-col gap-1.5 @lg:flex">
                      {stage.total > 0 ? (
                        <>
                          <span className="text-right text-[14px] text-muted-foreground tabular-nums">
                            {stage.done} of {stage.total}
                          </span>
                          <Progress value={stage.percent} aria-label={`${stage.percent}% complete`} />
                        </>
                      ) : (
                        <span className="text-right text-[14px] text-muted-foreground">Not planned yet</span>
                      )}
                    </span>
                    <span className="flex justify-end">
                      <StatusBadge status={project.status} />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="@container flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 @3xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 rounded-[20px]" />
        ))}
      </div>
      <Skeleton className="h-66 rounded-[20px]" />
      <Skeleton className="h-66 rounded-[20px]" />
    </div>
  );
}
