"use client";

import { useText } from "@/components/lang-provider";
import type { InvoiceStatus, ProjectStatus, RequestPriority, RequestStatus } from "@/generated/prisma/enums";
import { INVOICE_TONE, PRIORITY_TONE, REQUEST_TONE, STATUS_TONE } from "@/lib/project-meta";
import { LABELS } from "@/text/labels";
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
  return <Tag label={useText(LABELS).status[status]} tone={STATUS_TONE[status]} className={className} />;
}

export function RequestBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return <Tag label={useText(LABELS).request[status]} tone={REQUEST_TONE[status]} className={className} />;
}

export function PriorityBadge({ priority, className }: { priority: RequestPriority; className?: string }) {
  return <Tag label={useText(LABELS).priorityTag[priority]} tone={PRIORITY_TONE[priority]} className={className} />;
}

export function InvoiceBadge({ status, className }: { status: InvoiceStatus; className?: string }) {
  return <Tag label={useText(LABELS).invoice[status]} tone={INVOICE_TONE[status]} className={className} />;
}
