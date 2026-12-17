"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DateField } from "@/components/start/date-field";
import { StatusDot, tagClass } from "@/components/portal/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { InvoiceStatus, ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { setInvoiceStatus } from "@/lib/invoice-actions";
import { type ManageResult, setProjectStart, setProjectStatus, setRequestStatus } from "@/lib/manage-actions";
import { INVOICE, REQUEST, STATUS } from "@/lib/project-meta";
import { cn } from "cn";

const OFFLINE: ManageResult = { ok: false, message: "That didn’t save. Check your connection and try again." };

function BadgeSelect<T extends string>({
  label,
  options,
  status,
  save,
}: {
  label: string;
  options: Record<T, { label: string; tone: string }>;
  status: T;
  save: (status: T) => Promise<ManageResult>;
}) {
  const [value, setValue] = useState(status);
  const [seen, setSeen] = useState(status);
  const [pending, startTransition] = useTransition();

  if (seen !== status) {
    setSeen(status);
    setValue(status);
  }

  return (
    <Select
      value={value}
      onValueChange={(selected) => {
        const next = selected as T;
        setValue(next);
        startTransition(async () => {
          const result = await save(next).catch(() => OFFLINE);
          if (result.ok) return;
          setValue(status);
          toast.error(result.message);
        });
      }}
    >
      <SelectTrigger
        aria-label={`${label}: ${options[value].label}`}
        aria-busy={pending}
        className={cn(
          tagClass,
          options[value].tone,
          "relative justify-start border-0 pr-2 transition-[background-color,box-shadow,scale] select-none [-webkit-tap-highlight-color:transparent] active:scale-97 active:duration-75 motion-reduce:active:scale-100 [&>svg]:transition-[rotate] [&>svg]:duration-200 data-[state=open]:[&>svg]:rotate-180 motion-reduce:[&>svg]:transition-none after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-[color-mix(in_oklab,var(--tone)_24%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--tone)_24%,transparent)] [&>svg]:-ml-0.5 [&>svg]:size-3.5 [&>svg]:text-current [&>svg]:opacity-55",
        )}
      >
        <StatusDot tone={options[value].tone} />
        <SelectValue>{options[value].label}</SelectValue>
      </SelectTrigger>
      <SelectContent sideOffset={6} className="min-w-44">
        {(Object.keys(options) as T[]).map((key) => (
          <SelectItem key={key} value={key} textValue={options[key].label}>
            <span className="flex items-center gap-2.5">
              <StatusDot tone={options[key].tone} />
              {options[key].label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function StatusSelect({ projectId, status }: { projectId: string; status: ProjectStatus }) {
  return (
    <BadgeSelect
      label="Status"
      options={STATUS}
      status={status}
      save={(next) => setProjectStatus(projectId, next)}
    />
  );
}

export function RequestStatusSelect({ requestId, title, status }: { requestId: string; title: string; status: RequestStatus }) {
  return (
    <BadgeSelect
      label={`Status of ${title}`}
      options={REQUEST}
      status={status}
      save={(next) => setRequestStatus(requestId, next)}
    />
  );
}

export function InvoiceStatusSelect({ invoiceId, number, status }: { invoiceId: string; number: string; status: InvoiceStatus }) {
  return (
    <BadgeSelect
      label={`Status of invoice ${number}`}
      options={INVOICE}
      status={status}
      save={(next) => setInvoiceStatus(invoiceId, next)}
    />
  );
}

export function StartDate({ projectId, day }: { projectId: string; day: string | null }) {
  const [attempt, setAttempt] = useState(0);
  const [, startTransition] = useTransition();

  return (
    <DateField
      key={`${day}-${attempt}`}
      id="startDate"
      name="startDate"
      past
      label="Start date"
      placeholder="Not yet"
      defaultValue={day}
      className="-mx-2.5 h-9 w-[calc(100%+1.25rem)] rounded-[10px] border-0 bg-transparent px-2.5 text-[15px] hover:bg-muted focus-visible:ring-4 md:text-[15px] focus-visible:ring-foreground/8 data-[state=open]:bg-muted"
      onChange={(next) =>
        startTransition(async () => {
          const result = await setProjectStart(projectId, next).catch(() => OFFLINE);
          if (result.ok) return;
          setAttempt((count) => count + 1);
          toast.error(result.message);
        })
      }
    />
  );
}
