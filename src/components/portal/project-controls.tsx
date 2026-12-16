"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DateField } from "@/components/start/date-field";
import { RequestBadge, StatusBadge } from "@/components/portal/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { type ManageResult, setProjectStart, setProjectStatus, setRequestStatus } from "@/lib/manage-actions";
import { REQUEST, STATUS } from "@/lib/project-meta";

const OFFLINE: ManageResult = { ok: false, message: "That didn’t save. Check your connection and try again." };

function BadgeSelect<T extends string>({
  label,
  options,
  status,
  badge,
  save,
  className,
}: {
  label: string;
  options: Record<T, { label: string }>;
  status: T;
  badge: (status: T) => React.ReactNode;
  save: (status: T) => Promise<ManageResult>;
  className: string;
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
      <SelectTrigger variant="ghost" aria-label={label} aria-busy={pending} className={className}>
        <SelectValue>{badge(value)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(options) as T[]).map((key) => (
          <SelectItem key={key} value={key} textValue={options[key].label}>
            {badge(key)}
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
      badge={(key) => <StatusBadge status={key} />}
      save={(next) => setProjectStatus(projectId, next)}
      className="-mx-2.5 h-9 w-[calc(100%+1.25rem)] px-2.5"
    />
  );
}

export function RequestStatusSelect({ requestId, title, status }: { requestId: string; title: string; status: RequestStatus }) {
  return (
    <BadgeSelect
      label={`Status of ${title}`}
      options={REQUEST}
      status={status}
      badge={(key) => <RequestBadge status={key} />}
      save={(next) => setRequestStatus(requestId, next)}
      className="-mx-2.5 h-9 w-auto shrink-0 px-2.5 sm:-my-1"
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
      className="-mx-2.5 h-9 w-[calc(100%+1.25rem)] rounded-[10px] bg-transparent px-2.5 text-[15px] shadow-none transition-colors hover:bg-muted focus:shadow-none focus-visible:ring-4 focus-visible:ring-foreground/8 data-[state=open]:bg-muted"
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
