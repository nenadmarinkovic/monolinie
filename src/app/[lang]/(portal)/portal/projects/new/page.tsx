import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectFormSkeleton } from "@/components/portal/skeletons";
import { redirect } from "next/navigation";
import { NextSteps } from "@/components/portal/next-steps";
import { PortalPage } from "@/components/portal/page-header";
import { ProjectForm } from "@/components/portal/project-form";
import { BUDGETS } from "@/lib/briefs";
import { getLang, getText } from "@/lib/lang";
import { typeOptions } from "@/lib/project-meta";
import { requireUser } from "@/lib/session";
import { PORTAL, PROJECTS } from "@/text/portal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(PORTAL)).newProject} · Monolinie` };
}

export default async function NewProjectPage() {
  const lang = await getLang();
  const t = PROJECTS[lang];

  return (
    <>
      <PortalPage
        title={PORTAL[lang].newProject}
        parent={{ href: "/portal/projects", label: t.title }}
        description={t.newDescription}
        narrow
        aside={<NextSteps steps={t.steps} />}
      >
        <Suspense fallback={<ProjectFormSkeleton />}>
          <ClientOnly />
        </Suspense>
      </PortalPage>
    </>
  );
}

async function ClientOnly() {
  const user = await requireUser();
  if (user.role !== "CLIENT") redirect("/portal/projects");
  return <ProjectForm types={typeOptions(await getLang())} budgets={BUDGETS} />;
}
