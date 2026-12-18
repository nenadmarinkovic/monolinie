import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { StatusBadge } from "@/components/portal/status-badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { formatDate, progress, typeLabel } from "@/lib/project-meta";
import { getNotices, type Notice } from "@/lib/notifications";
import { PROJECT_KINDS, sentence } from "@/lib/notification-text";
import { getProjects } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";
import { PORTAL, PROJECTS } from "@/text/portal";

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
      <Suspense fallback={<ProjectGridSkeleton />}>
        <ProjectGrid />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction() {
  const user = await getCurrentUser();
  return user?.role === "CLIENT" ? <NewProjectButton /> : null;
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
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
      {projects.map((project) => {
        const { done, total, percent } = progress(project.milestones);
        const deadline = formatDate(project.deadline, lang);
        const notice = news.get(project.id);
        return (
          <li key={project.id}>
            <Link
              href={`/portal/projects/${project.id}`}
              className="group block h-full rounded-[20px] outline-none focus-visible:ring-3 focus-visible:ring-ring"
            >
              <Card className="h-full gap-5 py-5 transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:-translate-y-0.5 group-hover:shadow-[inset_0_0_0_1px_var(--hair-strong)] motion-reduce:group-hover:translate-y-0">
                <CardHeader className="gap-3 px-5">
                  <div className="flex min-w-0 items-center justify-between gap-3">
                    <span className="min-w-0 truncate text-[15px] text-muted-foreground">
                      {typeLabel(project, lang)}
                      {user.role === "ADMIN" && ` · ${project.client.company ?? project.client.name}`}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h2 className="text-[24px] leading-[1.2] tracking-[-0.015em]">{project.name}</h2>
                  {notice && (
                    <p className="flex items-baseline gap-2 text-[15px] font-medium">
                      <span aria-hidden className="size-2 shrink-0 translate-y-[-0.1em] rounded-full bg-[#5b84f1]" />
                      <span className="sr-only">{p.isNew}: </span>
                      {sentence(notice, lang)}
                    </p>
                  )}
                </CardHeader>
                <CardContent className="flex-1 px-5">
                  <p className="line-clamp-2 text-[16px] leading-relaxed text-muted-foreground">{project.summary}</p>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-3 px-5">
                  {total > 0 ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-[15px]">
                        <span className="text-muted-foreground">{p.milestones}</span>
                        <span className="tabular-nums">
                          {p.of(done, total)}
                        </span>
                      </div>
                      <Progress value={percent} aria-label={p.ofMilestones(done, total)} />
                    </div>
                  ) : (
                    <p className="text-[15px] text-muted-foreground">{p.planned}</p>
                  )}
                  {deadline && (
                    <p className="flex items-center gap-1.5 text-[15px] text-muted-foreground">
                      <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.8} className="size-4" />
                      {t.due(deadline)}
                    </p>
                  )}
                </CardFooter>
              </Card>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ProjectGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-66 rounded-[20px]" />
      ))}
    </div>
  );
}
