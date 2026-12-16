import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Requests · Monolinie",
};

export default function RequestsPage() {
  return (
    <>
      <PageHeader title="Requests" description="To-dos, changes and fixes you’ve asked for." />
      <EmptyState>No requests yet.</EmptyState>
    </>
  );
}
