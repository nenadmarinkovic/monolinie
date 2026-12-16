import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Overview · Monolinie",
};

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="Everything happening across your projects." />
      <EmptyState>Your projects, requests and invoices will show up here.</EmptyState>
    </>
  );
}
