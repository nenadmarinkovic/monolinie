import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectFormSkeleton } from "@/components/portal/skeletons";
import { redirect } from "next/navigation";
import { PortalPage } from "@/components/portal/page-header";
import { ProjectForm } from "@/components/portal/project-form";
import { BUDGETS } from "@/lib/briefs";
import { getLang, getText } from "@/lib/lang";
import { canEditProject, typeOptions } from "@/lib/project-meta";
import { getProject } from "@/lib/projects";
import { PROJECTS } from "@/text/portal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(PROJECTS)).editMeta} · Monolinie` };
}

export default async function EditProjectPage({
  params,
}: PageProps<"/[lang]/portal/projects/[id]/edit">) {
  const t = await getText(PROJECTS);

  return (
    <>
      <PortalPage
        title={t.edit}
        parent={{ href: "/portal/projects", label: t.title }}
        description={t.editDescription}
        narrow
      >
        <Suspense fallback={<ProjectFormSkeleton />}>
          <EditForm params={params} />
        </Suspense>
      </PortalPage>
    </>
  );
}

async function EditForm({
  params,
}: {
  params: PageProps<"/[lang]/portal/projects/[id]/edit">["params"];
}) {
  const { id } = await params;
  const { user, project } = await getProject(id);
  if (!canEditProject(user, project)) redirect(`/portal/projects/${id}`);

  return (
    <ProjectForm
      types={typeOptions(await getLang())}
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
        deadline: project.wish
          ? project.wish.toISOString().slice(0, 10)
          : null,
        preview: user.role === "ADMIN" ? project.preview : null,
      }}
    />
  );
}
