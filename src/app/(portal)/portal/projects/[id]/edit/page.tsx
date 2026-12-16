import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PortalPage } from "@/components/portal/page-header";
import { ProjectForm } from "@/components/portal/project-form";
import { Skeleton } from "@/components/ui/skeleton";
import { BUDGETS } from "@/lib/briefs";
import { canEditProject, TYPE } from "@/lib/project-meta";
import { getProject } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Edit project · Monolinie",
};

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

export default function EditProjectPage({
  params,
}: PageProps<"/portal/projects/[id]/edit">) {
  return (
    <>
      <PortalPage
        title="Edit"
        parent={{ href: "/portal/projects", label: "Projects" }}
        description="Update your brief here until the scope is agreed."
        narrow
      >
        <Suspense fallback={<Skeleton className="h-160 rounded-[20px]" />}>
          <EditForm params={params} />
        </Suspense>
      </PortalPage>
    </>
  );
}

async function EditForm({
  params,
}: {
  params: PageProps<"/portal/projects/[id]/edit">["params"];
}) {
  const { id } = await params;
  const { user, project } = await getProject(id);
  if (!canEditProject(user, project)) redirect(`/portal/projects/${id}`);

  return (
    <ProjectForm
      types={TYPES}
      budgets={BUDGETS}
      admin={user.role === "ADMIN"}
      project={{
        id: project.id,
        name: project.name,
        type: project.type,
        typeOther: project.typeOther,
        summary: project.summary,
        goals: project.goals,
        budget: project.budget,
        deadline: project.deadline
          ? project.deadline.toISOString().slice(0, 10)
          : null,
        preview: user.role === "ADMIN" ? project.preview : null,
      }}
    />
  );
}
