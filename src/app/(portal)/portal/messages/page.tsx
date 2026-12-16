import type { Metadata } from "next";
import { EmptyState, PortalPage } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Messages · Monolinie",
};

export default function MessagesPage() {
  return (
    <PortalPage title="Messages" description="Talk to the studio and keep every answer in one place.">
      <EmptyState>No messages yet.</EmptyState>
    </PortalPage>
  );
}
