import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Projects · Monolinie",
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader title="Projects" description="Follow the progress of each project." />
      <EmptyState>No projects yet.</EmptyState>
    </>
  );
}
