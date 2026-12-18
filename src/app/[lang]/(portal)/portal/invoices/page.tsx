import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Invoice03Icon } from "@hugeicons/core-free-icons";
import { DeleteInvoice } from "@/components/portal/delete-invoice";
import { CopyValue, PaymentMissing, ReportPayment } from "@/components/portal/invoice-payment";
import { ReadKinds } from "@/components/portal/read-notifications";
import { NewInvoice } from "@/components/portal/new-invoice";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { InvoiceStatusSelect } from "@/components/portal/project-controls";
import { InvoiceBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SectionSkeleton } from "@/components/portal/skeletons";
import { formatMoney } from "@/lib/invoice-meta";
import { getInvoices } from "@/lib/invoices";
import type { Lang } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { getNotices } from "@/lib/notifications";
import { INVOICE_KINDS } from "@/lib/notification-text";
import { paymentDetails } from "@/lib/payment";
import { formatDate } from "@/lib/project-meta";
import { INVOICES, PORTAL } from "@/text/portal";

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
      <Suspense fallback={<SectionSkeleton rows={3} />}>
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
  const [{ user, invoices }, notices, lang] = await Promise.all([getInvoices(), getNotices(), getLang()]);
  const admin = user.role === "ADMIN";
  const fresh = new Set(notices.filter((notice) => INVOICE_KINDS.includes(notice.kind)).map((notice) => notice.targetId));
  const t = INVOICES[lang];

  if (invoices.length === 0) return <EmptyState icon={Invoice03Icon}>{t.empty}</EmptyState>;
  const payable = !admin && invoices.some((invoice) => invoice.status === "OPEN");

  return (
    <div className="flex flex-col gap-6">
      {payable && <HowToPay lang={lang} />}
      <Card className="py-6">
        <ReadKinds kinds={INVOICE_KINDS} when={fresh.size > 0} />
        <CardContent className="px-6">
          <ul className="@container -my-4 flex flex-col divide-y divide-border">
            {invoices.map(({ id, number, cents, dueDate, status, paidAt, reportedAt, description, overdue, project }) => (
              <li key={id} className="flex flex-col gap-3 py-4 @xl:flex-row @xl:items-center @xl:justify-between @xl:gap-6">
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-baseline gap-x-3 text-[16px] font-medium sm:text-[17px]">
                    {fresh.has(id) && (
                      <span className="flex items-baseline">
                        <span aria-hidden className="size-2 translate-y-[-0.1em] rounded-full bg-[#5b84f1]" />
                        <span className="sr-only">{PORTAL[lang].isNew}</span>
                      </span>
                    )}
                    <span className="tabular-nums">{formatMoney(cents, lang)}</span>
                    <span className="text-[15px] font-normal wrap-anywhere text-muted-foreground">{number}</span>
                  </h2>
                  {description && <p className="mt-1 text-[15px] wrap-anywhere">{description}</p>}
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
                    {status === "OPEN" && reportedAt && (
                      <>
                        {" · "}
                        <span className="whitespace-nowrap text-foreground">{t.reportedOn(formatDate(reportedAt, lang))}</span>
                      </>
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {!admin && status === "OPEN" && !reportedAt && <ReportPayment invoiceId={id} number={number} />}
                  {admin && status === "OPEN" && reportedAt && <PaymentMissing invoiceId={id} number={number} />}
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
    </div>
  );
}

function HowToPay({ lang }: { lang: Lang }) {
  const t = INVOICES[lang];
  const details = paymentDetails();
  const rows = [
    { label: t.holder, value: details?.holder, copy: false },
    { label: t.iban, value: details?.iban, copy: true },
    { label: t.bic, value: details?.bic, copy: true },
  ].filter((row): row is { label: string; value: string; copy: boolean } => Boolean(row.value));

  return (
    <Card className="gap-4 py-6">
      <CardContent className="flex flex-col gap-4 px-6">
        <h2 className="text-[18px] font-medium">{t.howToPay}</h2>
        {rows.length > 0 ? (
          <>
            <dl className="grid gap-x-10 gap-y-3 sm:grid-cols-[auto_minmax(0,1fr)]">
              {rows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-[15px] text-muted-foreground max-sm:-mb-2">{row.label}</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 text-[16px] font-medium tabular-nums wrap-anywhere">
                    {row.value}
                    {row.copy && <CopyValue label={row.label} value={row.value} />}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="text-[15px] text-muted-foreground">{t.payNote}</p>
          </>
        ) : (
          <p className="text-[15px] text-muted-foreground">{t.payOnPdf}</p>
        )}
      </CardContent>
    </Card>
  );
}
