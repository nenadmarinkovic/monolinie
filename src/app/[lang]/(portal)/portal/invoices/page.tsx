import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { DeleteInvoice } from "@/components/portal/delete-invoice";
import { MarkSeen } from "@/components/portal/mark-seen";
import { NewInvoice } from "@/components/portal/new-invoice";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { InvoiceStatusSelect } from "@/components/portal/project-controls";
import { InvoiceBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/invoice-meta";
import { getInvoices } from "@/lib/invoices";
import { getLang, getText } from "@/lib/lang";
import { formatDate } from "@/lib/project-meta";
import { INVOICES } from "@/text/portal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(INVOICES)).title} · Monolinie` };
}

export default async function InvoicesPage() {
  const t = await getText(INVOICES);

  return (
    <PortalPage
      title={t.title}
      description={t.description}
      actions={
        <Suspense>
          <StudioAction />
        </Suspense>
      }
    >
      <Suspense fallback={<Skeleton className="h-60 rounded-[20px]" />}>
        <Invoices />
      </Suspense>
    </PortalPage>
  );
}

async function StudioAction() {
  const { user, projects } = await getInvoices();
  if (user.role !== "ADMIN" || projects.length === 0) return null;
  return <NewInvoice projects={projects.map(({ id, name, client }) => ({ id, name: `${name} · ${client.company ?? client.name}` }))} />;
}

async function Invoices() {
  const { user, invoices, latest } = await getInvoices();
  const admin = user.role === "ADMIN";
  const lang = await getLang();
  const t = INVOICES[lang];

  if (invoices.length === 0) return <EmptyState>{t.empty}</EmptyState>;

  return (
    <Card className="py-6">
      <MarkSeen section="INVOICES" latest={latest} />
      <CardContent className="px-6">
        <ul className="@container -my-4 flex flex-col divide-y divide-border">
          {invoices.map(({ id, number, cents, dueDate, status, paidAt, overdue, project }) => (
            <li key={id} className="flex flex-col gap-3 py-4 @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-6">
              <div className="min-w-0">
                <h2 className="flex flex-wrap items-baseline gap-x-3 text-[16px] font-medium sm:text-[17px]">
                  <span className="tabular-nums">{formatMoney(cents, lang)}</span>
                  <span className="text-[15px] font-normal wrap-anywhere text-muted-foreground">{number}</span>
                </h2>
                <p className="mt-1 text-[15px] text-muted-foreground">
                  <Link
                    href={`/portal/projects/${project.id}`}
                    className="rounded-sm text-foreground transition-colors outline-none hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {project.name}
                  </Link>
                  {admin && ` · ${project.client.company ?? project.client.name}`}
                  {" · "}
                  <span className={overdue ? "whitespace-nowrap text-destructive" : "whitespace-nowrap"}>
                    {paidAt ? t.paid(formatDate(paidAt, lang)) : (overdue ? t.wasDue : t.due)(formatDate(dueDate, lang))}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {admin ? <InvoiceStatusSelect invoiceId={id} number={number} status={status} /> : <InvoiceBadge status={status} />}
                <Button variant="outline" size="sm" asChild>
                  <a href={`/portal/invoices/${id}`} target="_blank" rel="noopener" aria-label={t.open(number)}>
                    PDF
                    <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
                  </a>
                </Button>
                {admin && <DeleteInvoice invoiceId={id} number={number} />}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
