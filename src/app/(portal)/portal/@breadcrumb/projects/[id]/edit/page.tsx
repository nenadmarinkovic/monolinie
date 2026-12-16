import { Suspense } from "react";
import { PortalBreadcrumb } from "@/components/portal/portal-breadcrumb";
import { getProjectName } from "@/lib/projects";

export default function EditProjectBreadcrumbPage({ params }: PageProps<"/portal/projects/[id]/edit">) {
  return (
    <Suspense fallback={<PortalBreadcrumb page="" />}>
      <EditProjectBreadcrumb params={params} />
    </Suspense>
  );
}

async function EditProjectBreadcrumb({ params }: { params: PageProps<"/portal/projects/[id]/edit">["params"] }) {
  const { id } = await params;
  const name = await getProjectName(id);
  return <PortalBreadcrumb page={name ? `Edit ${name}` : "Edit project"} />;
}
