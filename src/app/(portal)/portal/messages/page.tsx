import type { Metadata } from "next";
import { EmptyState, PortalPage } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Messages · Monolinie",
};

export default function MessagesPage() {
  return (
    <PortalPage title="Messages" description="Conversations with the studio.">
      <EmptyState>No messages yet.</EmptyState>
    </PortalPage>
  );
}
