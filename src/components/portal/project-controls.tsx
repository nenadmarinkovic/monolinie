"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { DateField } from "@/components/start/date-field";
import { StatusBadge } from "@/components/portal/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { type ManageResult, setProjectStart, setProjectStatus } from "@/lib/manage-actions";
import { STATUS } from "@/lib/project-meta";

const OFFLINE: ManageResult = { ok: false, message: "That didn’t save. Check your connection and try again." };

export function StatusSelect({ projectId, status }: { projectId: string; status: ProjectStatus }) {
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
        const next = selected as ProjectStatus;
        setValue(next);
        startTransition(async () => {
          const result = await setProjectStatus(projectId, next).catch(() => OFFLINE);
          if (result.ok) return;
          setValue(status);
          toast.error(result.message);
        });
      }}
    >
      <SelectTrigger variant="ghost" aria-label="Status" aria-busy={pending} className="-mx-2.5 h-9 w-[calc(100%+1.25rem)] px-2.5">
        <SelectValue>
          <StatusBadge status={value} />
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {(Object.keys(STATUS) as ProjectStatus[]).map((key) => (
          <SelectItem key={key} value={key} textValue={STATUS[key].label}>
            <StatusBadge status={key} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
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
