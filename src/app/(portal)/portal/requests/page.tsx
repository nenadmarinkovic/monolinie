import type { Metadata } from "next";
import { EmptyState, PortalPage } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Requests · Monolinie",
};

export default function RequestsPage() {
  return (
    <PortalPage title="Requests" description="To-dos, changes and fixes you’ve asked for, in one list.">
      <EmptyState>No requests yet.</EmptyState>
    </PortalPage>
  );
}
