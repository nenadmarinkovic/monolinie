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
import type { Lang } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { formatDate, progress, typeLabel } from "@/lib/project-meta";
import { getOverview } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { LABELS } from "@/text/labels";
import { OVERVIEW, PORTAL } from "@/text/portal";
import { cn } from "cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(OVERVIEW)).title} · Monolinie` };
}

type Overview = Awaited<ReturnType<typeof getOverview>>;

export default async function OverviewPage() {
  const t = await getText(OVERVIEW);

  return (
    <PortalPage
      title={t.title}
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

function list(parts: string[], and: string) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")}${and}${parts.at(-1)}`;
}

function greeting(timeZone: string | null, lang: Lang) {
  const t = OVERVIEW[lang];
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: timeZone ?? "Europe/Vienna" }).format(new Date()));
  if (hour < 5) return t.evening;
  if (hour < 12) return t.morning;
  if (hour < 18) return t.afternoon;
  return t.evening;
}

function tally(projects: Overview["projects"], status: ProjectStatus[]) {
  return projects.filter((project) => status.includes(project.status)).length;
}

function summary({ user, projects }: Overview, lang: Lang) {
  const t = OVERVIEW[lang];
  if (projects.length === 0) {
    return user.role === "CLIENT" ? t.firstProject : t.noProjects;
  }

  const active = tally(projects, ["ACTIVE"]);
  const review = tally(projects, ["REVIEW"]);
  const requested = tally(projects, ["REQUESTED"]);
  const proposal = tally(projects, ["PROPOSAL"]);
  const parts: string[] = [];

  if (user.role === "ADMIN") {
    if (requested) parts.push(t.newBriefs(requested));
    if (active) parts.push(t.active(active));
    if (review) parts.push(t.withClients(review));
    if (proposal) parts.push(t.proposalsOut(proposal));
  } else {
    if (review) parts.push(t.toReview(review));
    if (active) parts.push(t.active(active));
    if (proposal) parts.push(t.proposalsIn(proposal));
    if (requested) parts.push(t.briefs(requested));
  }

  if (parts.length === 0) return t.quiet;
  return t.have(list(parts, t.and));
}

async function Statement() {
  const overview = await getOverview();
  const lang = await getLang();
  const firstName = overview.user.name.split(" ")[0];
  return (
    <>
      <span className="text-muted-foreground">
        {greeting(overview.user.timeZone, lang)}
        {firstName && `, ${firstName}`}.
      </span>{" "}
      {summary(overview, lang)}
    </>
  );
}

function client(project: Overview["projects"][number]) {
  return project.client.company ?? project.client.name;
}

async function OverviewBody() {
  const { user, projects } = await getOverview();
  const lang = await getLang();
  const t = OVERVIEW[lang];
  const p = PORTAL[lang];
  const stages = LABELS[lang].milestone;

  if (projects.length === 0) {
    return (
      <EmptyState>
        {user.role === "CLIENT" ? (
          <div className="flex flex-col items-center gap-4">
            <p>{t.emptyClient}</p>
            <NewProjectButton variant="outline" />
          </div>
        ) : (
          t.emptyStudio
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
    { label: t.open, value: open.length, note: t.completed(projects.length - open.length) },
    { label: t.review, value: tally(projects, ["REVIEW"]), note: user.role === "CLIENT" ? t.waitingForYou : t.atClients },
    { label: t.milestonesDone, value: total ? `${done}/${total}` : "–", note: total ? t.overall(percent) : p.notPlanned },
    {
      label: t.nextDeadline,
      value: nextDeadline ? formatDate(nextDeadline.deadline, lang) : "–",
      note: nextDeadline ? nextDeadline.name : t.noneSet,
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
          <CardTitle>{t.comingUp}</CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          {upcoming.length === 0 ? (
            <p className="text-[15px] text-muted-foreground">{t.noMilestones}</p>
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
                      {milestone.status === "IN_PROGRESS" ? stages.IN_PROGRESS : (formatDate(milestone.dueDate, lang) ?? stages.UPCOMING)}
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
            {t.recent}
            <Link
              href="/portal/projects"
              className="group inline-flex items-center gap-1.5 text-[15px] font-normal text-muted-foreground transition-colors hover:text-foreground"
            >
              {t.all}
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
                        {typeLabel(project, lang)}
                        {user.role === "ADMIN" && ` · ${client(project)}`} · {t.updated(formatDate(project.updatedAt, lang))}
                      </span>
                    </span>
                    <span className="hidden flex-col gap-1.5 @lg:flex">
                      {stage.total > 0 ? (
                        <>
                          <span className="text-right text-[14px] text-muted-foreground tabular-nums">
                            {p.of(stage.done, stage.total)}
                          </span>
                          <Progress value={stage.percent} aria-label={p.complete(stage.percent)} />
                        </>
                      ) : (
                        <span className="text-right text-[14px] text-muted-foreground">{p.notPlanned}</span>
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
