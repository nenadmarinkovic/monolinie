"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { DateField } from "@/components/start/date-field";
import { StatusDot, tagClass } from "@/components/portal/status-badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { InvoiceStatus, ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { setInvoiceStatus } from "@/lib/invoice-actions";
import { type ManageResult, setProjectStart, setProjectStatus, setRequestStatus } from "@/lib/manage-actions";
import { INVOICE_TONE, REQUEST_TONE, STATUS_TONE } from "@/lib/project-meta";
import { LABELS } from "@/text/labels";
import { labelClass, textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PORTAL, PROJECT, PROJECT_REQUESTS } from "@/text/portal";
import { cn } from "cn";

function BadgeSelect<T extends string>({
  label,
  labels,
  tones,
  status,
  save,
}: {
  label: string;
  labels: Record<T, string>;
  tones: Record<T, string>;
  status: T;
  save: (status: T) => Promise<ManageResult>;
}) {
  const t = useText(PORTAL);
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
          const result = await save(next).catch((): ManageResult => ({ ok: false, message: t.offline }));
          if (result.ok) return;
          setValue(status);
          if (result.message) toast.error(result.message);
        });
      }}
    >
      <SelectTrigger
        aria-label={`${label}: ${labels[value]}`}
        aria-busy={pending}
        className={cn(
          tagClass,
          tones[value],
          "relative justify-start border-0 pr-2 transition-[background-color,box-shadow,scale] select-none [-webkit-tap-highlight-color:transparent] active:scale-97 active:duration-75 motion-reduce:active:scale-100 [&>svg]:transition-[rotate] [&>svg]:duration-200 data-[state=open]:[&>svg]:rotate-180 motion-reduce:[&>svg]:transition-none after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-[color-mix(in_oklab,var(--tone)_24%,transparent)] data-[state=open]:bg-[color-mix(in_oklab,var(--tone)_24%,transparent)] [&>svg]:-ml-0.5 [&>svg]:size-3.5 [&>svg]:text-current [&>svg]:opacity-55",
        )}
      >
        <StatusDot tone={tones[value]} />
        <SelectValue>{labels[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent sideOffset={6} className="min-w-44">
        {(Object.keys(labels) as T[]).map((key) => (
          <SelectItem key={key} value={key} textValue={labels[key]}>
            <span className="flex items-center gap-2.5">
              <StatusDot tone={tones[key]} />
              {labels[key]}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export function StatusSelect({ projectId, status }: { projectId: string; status: ProjectStatus }) {
  const t = useText(PORTAL);
  return (
    <BadgeSelect
      label={t.status}
      labels={useText(LABELS).status}
      tones={STATUS_TONE}
      status={status}
      save={(next) => setProjectStatus(projectId, next)}
    />
  );
}

export function RequestStatusSelect({ requestId, title, status }: { requestId: string; title: string; status: RequestStatus }) {
  const t = useText(PORTAL);
  const r = useText(PROJECT_REQUESTS);
  const [ask, setAsk] = useState<((result: ManageResult) => void) | null>(null);
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);

  function close(result: ManageResult) {
    ask?.(result);
    setAsk(null);
    setNote("");
    setSending(false);
  }

  return (
    <>
      <BadgeSelect
        label={t.statusOf(title)}
        labels={useText(LABELS).request}
        tones={REQUEST_TONE}
        status={status}
        save={(next) =>
          next === "DONE" ? new Promise<ManageResult>((resolve) => setAsk(() => resolve)) : setRequestStatus(requestId, next)
        }
      />
      <Dialog open={ask !== null} onOpenChange={(open) => !open && !sending && close({ ok: false, message: "" })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{r.markDoneTitle(title)}</DialogTitle>
            <DialogDescription>{r.markDoneDetail}</DialogDescription>
          </DialogHeader>
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              setSending(true);
              const result = await setRequestStatus(requestId, "DONE", note).catch((): ManageResult => ({ ok: false, message: t.offline }));
              close(result);
            }}
            className="flex flex-col gap-5"
          >
            <div className="flex flex-col gap-2">
              <Label htmlFor={`reply-${requestId}`} className={labelClass}>
                {r.replyLabel}
              </Label>
              <Textarea
                id={`reply-${requestId}`}
                value={note}
                maxLength={2000}
                placeholder={r.replyHint}
                onChange={(event) => setNote(event.target.value)}
                className={cn(textareaClass, "min-h-28")}
              />
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="secondary" disabled={sending}>
                  {t.cancel}
                </Button>
              </DialogClose>
              <Button type="submit" disabled={sending}>
                {r.markDone}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export function InvoiceStatusSelect({ invoiceId, number, status }: { invoiceId: string; number: string; status: InvoiceStatus }) {
  const t = useText(PORTAL);
  return (
    <BadgeSelect
      label={t.statusOfInvoice(number)}
      labels={useText(LABELS).invoice}
      tones={INVOICE_TONE}
      status={status}
      save={(next) => setInvoiceStatus(invoiceId, next)}
    />
  );
}

export function StartDate({ projectId, day }: { projectId: string; day: string | null }) {
  const t = useText(PROJECT);
  const p = useText(PORTAL);
  const [attempt, setAttempt] = useState(0);
  const [, startTransition] = useTransition();

  return (
    <DateField
      key={`${day}-${attempt}`}
      id="startDate"
      name="startDate"
      past
      label={t.startDate}
      placeholder={t.notYet}
      defaultValue={day}
      className="-mx-2.5 h-9 w-[calc(100%+1.25rem)] rounded-[10px] border-0 bg-transparent px-2.5 text-[15px] hover:bg-muted focus-visible:ring-4 md:text-[15px] focus-visible:ring-foreground/8 data-[state=open]:bg-muted"
      onChange={(next) =>
        startTransition(async () => {
          const result = await setProjectStart(projectId, next).catch((): ManageResult => ({ ok: false, message: p.offline }));
          if (result.ok) return;
          setAttempt((count) => count + 1);
          toast.error(result.message);
        })
      }
    />
  );
}
