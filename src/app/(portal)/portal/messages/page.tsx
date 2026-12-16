import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Messages · Monolinie",
};

export default function MessagesPage() {
  return (
    <>
      <PageHeader title="Messages" description="Conversations with the studio." />
      <EmptyState>No messages yet.</EmptyState>
    </>
  );
}
