import { Suspense } from "react";
import { PortalBreadcrumb } from "@/components/portal/portal-breadcrumb";
import { getProjectName } from "@/lib/projects";

export default function ProjectBreadcrumbPage({ params }: PageProps<"/portal/projects/[id]">) {
  return (
    <Suspense fallback={<PortalBreadcrumb page="" />}>
      <ProjectBreadcrumb params={params} />
    </Suspense>
  );
}

async function ProjectBreadcrumb({ params }: { params: PageProps<"/portal/projects/[id]">["params"] }) {
  const { id } = await params;
  const name = await getProjectName(id);
  return <PortalBreadcrumb page={name ?? undefined} />;
}
