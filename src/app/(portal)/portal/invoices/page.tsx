import type { Metadata } from "next";
import { EmptyState, PageHeader } from "@/components/portal/page-header";

export const metadata: Metadata = {
  title: "Invoices · Monolinie",
};

export default function InvoicesPage() {
  return (
    <>
      <PageHeader title="Invoices" description="Invoices from the studio." />
      <EmptyState>No invoices yet.</EmptyState>
    </>
  );
}
