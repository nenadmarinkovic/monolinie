import type { Metadata } from "next";
import { cn } from "cn";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, BubbleChatIcon, File02Icon, Loading03Icon, PauseIcon, Tick02Icon, ViewIcon } from "@hugeicons/core-free-icons";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import { stageLine } from "@/components/portal/stage-card";
import { StatusBadge } from "@/components/portal/status-badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ProjectCardSkeleton } from "@/components/portal/skeletons";
import { getLang, getText } from "@/lib/lang";
import { formatDate, progress, typeLabel } from "@/lib/project-meta";
import { getNotices, type Notice } from "@/lib/notifications";
import { PROJECT_KINDS, sentence } from "@/lib/notification-text";
import { countProjects, getProjects } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { PORTAL, PROJECTS } from "@/text/portal";


const STEP_ICON: Record<ProjectStatus, typeof File02Icon> = {
  REQUESTED: BubbleChatIcon,
  PROPOSAL: File02Icon,
  ACTIVE: Loading03Icon,
  REVIEW: ViewIcon,
  COMPLETED: Tick02Icon,
  PAUSED: PauseIcon,
};
export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(PROJECTS)).title} · Monolinie` };
}

export default async function ProjectsPage() {
  const t = await getText(PROJECTS);

  return (
    <PortalPage
      title={t.title}
      description={t.description}
      actions={
        <Suspense>
          <ClientAction />
        </Suspense>
      }
    >
      <Suspense>
        <CountedGrid />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction() {
  const user = await getCurrentUser();
  return user?.role === "CLIENT" ? <NewProjectButton /> : null;
}

async function CountedGrid() {
  const count = await countProjects();
  return (
    <Suspense fallback={<ProjectGridSkeleton count={count} />}>
      <ProjectGrid />
    </Suspense>
  );
}

async function ProjectGrid() {
  const [{ user, projects }, notices, lang] = await Promise.all([getProjects(), getNotices(), getLang()]);
  const news = new Map<string, Notice>();
  for (const notice of notices) if (PROJECT_KINDS.includes(notice.kind) && !news.has(notice.project.id)) news.set(notice.project.id, notice);
  const t = PROJECTS[lang];
  const p = PORTAL[lang];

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

  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {projects.map((project) => {
        const { done, total, percent } = progress(project.milestones);
        const deadline = formatDate(project.deadline, lang);
        const notice = news.get(project.id);
        const stage = stageLine({
          status: project.status,
          declined: Boolean(project.declinedAt),
          admin: user.role === "ADMIN",
          milestone: project.milestones.find((item) => item.status === "IN_PROGRESS")?.title ?? null,
          next: project.milestones.find((item) => item.status === "UPCOMING")?.title ?? null,
          lang,
        });
        return (
          <li key={project.id}>
            <Link
              href={`/portal/projects/${project.id}`}
              className="group block h-full rounded-[20px] outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Card className="h-full gap-0 py-0 transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-0.5 group-hover:shadow-[inset_0_0_0_1px_var(--hair-strong)] motion-reduce:group-hover:translate-y-0">
                <CardHeader className="gap-4 px-7 pt-7">
                  <div className="flex min-w-0 items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                      {typeLabel(project, lang)}
                      {user.role === "ADMIN" && ` · ${project.client.company ?? project.client.name}`}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h2 className="flex items-start justify-between gap-4 text-[28px] leading-[1.15] tracking-[-0.02em] text-balance">
                    {project.name}
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      strokeWidth={1.8}
                      aria-hidden
                      className="mt-2 size-5 shrink-0 -translate-x-1 text-muted-foreground opacity-0 transition-[opacity,translate] duration-300 group-hover:translate-x-0 group-hover:opacity-100 motion-reduce:transition-none"
                    />
                  </h2>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-5 px-7 pt-2.5 pb-6">
                  <p className="line-clamp-2 max-w-[56ch] text-[16px] leading-relaxed text-muted-foreground">{project.summary}</p>
                  <div className="mt-auto flex items-center gap-3.5 pt-2">
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-10 shrink-0 items-center justify-center rounded-full",
                        stage.yours ? "bg-[#5b84f1]/12 text-[#3d68d8] dark:text-[#8eaaf5]" : "shadow-[inset_0_0_0_1px_var(--hair-strong)] text-foreground",
                      )}
                    >
                      {stage.milestone ? (
                        <MilestoneIcon status={stage.milestone} className="size-5 text-current" />
                      ) : (
                        <HugeiconsIcon icon={STEP_ICON[project.status]} strokeWidth={1.8} className="size-5" />
                      )}
                    </span>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      {notice ? (
                        <p className="flex items-baseline gap-2 text-[14px] font-medium text-[#3d68d8] dark:text-[#8eaaf5]">
                          <span className="sr-only">{p.isNew}: </span>
                          <span className="truncate">{sentence(notice, lang)}</span>
                        </p>
                      ) : (
                        <p className={cn("truncate text-[14px]", stage.yours ? "font-medium text-[#3d68d8] dark:text-[#8eaaf5]" : "text-muted-foreground")}>
                          {[stage.label, stage.owner].filter(Boolean).join(" · ")}
                        </p>
                      )}
                      <p className="truncate text-[17px] font-medium tracking-[-0.01em]">{stage.title}</p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-3.5 px-7 pt-1 pb-7">
                  <div className="flex items-baseline justify-between gap-6 text-[15px]">
                    <span className="text-muted-foreground">
                      {total > 0 ? (
                        <>
                          <span aria-hidden>
                            <span className="font-medium text-foreground tabular-nums">
                              {done}/{total}
                            </span>{" "}
                            {p.milestones.toLowerCase()}
                          </span>
                          <span className="sr-only">{p.ofMilestones(done, total)}</span>
                        </>
                      ) : (
                        p.notPlanned
                      )}
                    </span>
                    {deadline && (
                      <span className="text-muted-foreground">
                        {t.dueLabel} <span className="font-medium text-foreground">{deadline}</span>
                      </span>
                    )}
                  </div>
                  {total > 0 && <Progress value={percent} aria-hidden className="h-1" />}
                </CardFooter>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ProjectGridSkeleton({ count }: { count: number }) {
  if (count === 0) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {Array.from({ length: Math.min(count, 8) }, (_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  );
}
