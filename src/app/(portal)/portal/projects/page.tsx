import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { MarkSeen } from "@/components/portal/mark-seen";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { StatusBadge } from "@/components/portal/status-badge";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate, progress, typeLabel } from "@/lib/project-meta";
import { getProjects } from "@/lib/projects";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Projects · Monolinie",
};

export default function ProjectsPage() {
  return (
    <PortalPage
      title="Projects"
      description="Follow each project here, from first brief to launch."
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
  const { user, projects, latest } = await getProjects();

  if (projects.length === 0) {
    return (
      <EmptyState>
        {user.role === "CLIENT" ? (
          <div className="flex flex-col items-center gap-4">
            <p>No projects yet. Describe what you have in mind and it will show up here.</p>
            <NewProjectButton variant="outline" />
          </div>
        ) : (
          "No projects yet."
        )}
      </EmptyState>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3">
      <MarkSeen section="PROJECTS" latest={latest} />
      {projects.map((project) => {
        const { done, total, percent } = progress(project.milestones);
        const deadline = formatDate(project.deadline);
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
                      {typeLabel(project)}
                      {user.role === "ADMIN" && ` · ${project.client.company ?? project.client.name}`}
                    </span>
                    <StatusBadge status={project.status} />
                  </div>
                  <h2 className="text-[24px] leading-[1.2] tracking-[-0.015em]">{project.name}</h2>
                </CardHeader>
                <CardContent className="flex-1 px-5">
                  <p className="line-clamp-2 text-[16px] leading-relaxed text-muted-foreground">{project.summary}</p>
                </CardContent>
                <CardFooter className="flex-col items-stretch gap-3 px-5">
                  {total > 0 ? (
                    <div className="flex flex-col gap-2">
                      <div className="flex justify-between text-[15px]">
                        <span className="text-muted-foreground">Milestones</span>
                        <span className="tabular-nums">
                          {done} of {total}
                        </span>
                      </div>
                      <Progress value={percent} aria-label={`${done} of ${total} milestones done`} />
                    </div>
                  ) : (
                    <p className="text-[15px] text-muted-foreground">Milestones are planned once the scope is agreed.</p>
                  )}
                  {deadline && (
                    <p className="flex items-center gap-1.5 text-[15px] text-muted-foreground">
                      <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.8} className="size-4" />
                      Due {deadline}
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
