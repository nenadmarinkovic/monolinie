import type { InvoiceStatus, ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { INVOICE, REQUEST, STATUS } from "@/lib/project-meta";
import { cn } from "cn";

export const tagClass =
  "inline-flex h-7 w-fit shrink-0 items-center gap-2 rounded-full bg-[color-mix(in_oklab,var(--tone)_14%,transparent)] px-3 text-[13px] leading-none font-medium whitespace-nowrap text-foreground";

export function StatusDot({ tone }: { tone: string }) {
  return <span aria-hidden className={cn("size-2 shrink-0 rounded-full bg-(--tone)", tone)} />;
}

function Tag({ label, tone, className }: { label: string; tone: string; className?: string }) {
  return (
    <span className={cn(tagClass, tone, className)}>
      <StatusDot tone={tone} />
      {label}
    </span>
  );
}

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return <Tag {...STATUS[status]} className={className} />;
}

export function RequestBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return <Tag {...REQUEST[status]} className={className} />;
}

export function InvoiceBadge({ status, className }: { status: InvoiceStatus; className?: string }) {
  return <Tag {...INVOICE[status]} className={className} />;
}
