"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Cancel01Icon, File02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useLang, useText } from "@/components/lang-provider";
import { AttachButton, FileList, useUploads } from "@/components/portal/file-picker";
import { Field } from "@/components/start/brief-fields";
import { inputClass, labelClass, textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import type { RequestPriority } from "@/generated/prisma/enums";
import { type AttachedFile, formatSize } from "@/lib/attachment-meta";
import { PRIORITY_TONE } from "@/lib/project-meta";
import { LABELS } from "@/text/labels";
import { createRequest, type RequestField, type RequestResult, updateRequest } from "@/lib/request-actions";
import { FILES, PORTAL, REQUESTS } from "@/text/portal";
import { cn } from "cn";

type Projects = { id: string; name: string }[];
export type Editable = { id: string; title: string; description: string | null; priority: RequestPriority; files: AttachedFile[] };

const PRIORITIES = ["LOW", "NORMAL", "HIGH"] as const;

export function NewRequest({ projects, variant, size }: { projects: Projects } & Pick<React.ComponentProps<typeof Button>, "variant" | "size">) {
  const t = useText(REQUESTS);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
          {t.new}
        </Button>
      </DialogTrigger>
      <DialogContent className="pb-0 sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{t.new}</DialogTitle>
          <DialogDescription>
            {t.newIntro} {t.question}{" "}
            <Link
              href={projects.length === 1 ? `/portal/messages?project=${projects[0].id}` : "/portal/messages"}
              className="rounded-sm font-medium text-foreground transition-opacity outline-none hover:opacity-70 focus-visible:ring-3 focus-visible:ring-ring"
            >
              {t.questionAction}
            </Link>
          </DialogDescription>
        </DialogHeader>
        <RequestForm projects={projects} onSent={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function EditRequest({ request, open, onOpenChange }: { request: Editable; open: boolean; onOpenChange: (open: boolean) => void }) {
  const t = useText(REQUESTS);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="pb-0 sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{t.edit}</DialogTitle>
          <DialogDescription>{t.editIntro}</DialogDescription>
        </DialogHeader>
        <RequestForm request={request} onSent={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function RequestForm({ projects = [], request, onSent }: { projects?: Projects; request?: Editable; onSent: () => void }) {
  const t = useText(REQUESTS);
  const p = useText(PORTAL);
  const [error, setError] = useState<Extract<RequestResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
  const files = useUploads();
  const [removed, setRemoved] = useState<string[]>([]);
  const kept = request?.files.filter((file) => !removed.includes(file.id)) ?? [];
  const message = (field: RequestField) => (error?.field === field ? error.message : undefined);

  function clearError(field: string) {
    if (error?.field === field) setError(null);
  }

  return (
    <form
      noValidate
      onChange={(event) => {
        const target = event.nativeEvent.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) clearError(target.name);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || files.uploading) return;
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await (request ? updateRequest(request.id, data) : createRequest(data)).catch(
            (): RequestResult => ({ ok: false, message: request ? p.offline : p.notSent }),
          );
          if (!result.ok) return setError(result);
          onSent();
          toast.success(request ? t.saved : t.sent);
        });
      }}
      {...files.receive}
      className="flex min-w-0 flex-col gap-5"
    >
      {request ? null : projects.length === 1 ? (
        <input type="hidden" name="projectId" value={projects[0].id} />
      ) : (
        <Field label={p.project} name="projectId" error={message("projectId")}>
          <Select name="projectId" onValueChange={() => clearError("projectId")}>
            <SelectTrigger id="projectId" aria-invalid={Boolean(message("projectId"))} className={inputClass}>
              <SelectValue placeholder={p.pickProject} />
            </SelectTrigger>
            <SelectContent>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id}>
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
      )}
      <PriorityPicker defaultValue={request?.priority ?? "NORMAL"} />
      <Field label={t.what} name="title" error={message("title")}>
        <Input
          id="title"
          name="title"
          maxLength={120}
          defaultValue={request?.title}
          placeholder={t.example}
          aria-invalid={Boolean(message("title"))}
          className={inputClass}
        />
      </Field>
      <Field label={t.details} name="description" optional error={message("description")} hint={t.detailsHint}>
        <Textarea
          id="description"
          name="description"
          maxLength={5000}
          defaultValue={request?.description ?? undefined}
          aria-invalid={Boolean(message("description"))}
          className={cn(textareaClass, "min-h-28")}
        />
      </Field>
      <div className="flex min-w-0 flex-col gap-3">
        <AttachButton {...files} drop disabled={pending} />
        {kept.length > 0 && <SavedFiles files={kept} disabled={pending} onRemove={(id) => setRemoved((current) => [...current, id])} />}
        {removed.map((id) => (
          <input key={id} type="hidden" name="removeFile" value={id} />
        ))}
        <FileList {...files} disabled={pending} />
      </div>
      {error && !error.field && (
        <FieldError>{error.message}</FieldError>
      )}
      <DialogFooter className="sticky bottom-0 -mx-6 mt-1 border-t border-border bg-popover px-6 py-4">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={pending}>
            {p.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" disabled={pending || files.uploading}>
          {request ? (pending ? t.saving : t.save) : pending ? p.sending : t.send}
        </Button>
      </DialogFooter>
    </form>
  );
}

function PriorityPicker({ defaultValue }: { defaultValue: RequestPriority }) {
  const t = useText(REQUESTS);
  const labels = useText(LABELS).priority;
  const [value, setValue] = useState<RequestPriority>(defaultValue);

  return (
    <div className="flex flex-col gap-2.5">
      <span id="priority-label" className={labelClass}>
        {t.priority}
      </span>
      <input type="hidden" name="priority" value={value} />
      <ToggleGroup
        type="single"
        value={value}
        onValueChange={(next) => next && setValue(next as RequestPriority)}
        aria-labelledby="priority-label"
        className="relative grid w-fit grid-cols-3 gap-0 rounded-full bg-secondary p-1"
      >
        <span
          aria-hidden
          style={{ transform: `translateX(${PRIORITIES.indexOf(value) * 100}%)` }}
          className="pointer-events-none absolute inset-y-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-tile shadow-[0_1px_2px_rgb(11_16_32/0.1)] transition-transform duration-300 ease-(--ease-glide) motion-reduce:transition-none dark:bg-popover dark:shadow-[inset_0_0_0_1px_var(--hair-strong)]"
        />
        {PRIORITIES.map((priority) => (
          <ToggleGroupItem
            key={priority}
            value={priority}
            className={cn(
              "relative h-9 gap-2.5 rounded-full px-5 text-[15px] font-normal text-muted-foreground transition-[color,opacity] duration-200 hover:bg-transparent hover:text-foreground active:opacity-70 data-[state=on]:bg-transparent data-[state=on]:font-medium data-[state=on]:text-foreground motion-reduce:transition-none",
              PRIORITY_TONE[priority],
            )}
          >
            <span aria-hidden className="size-2 shrink-0 rounded-full bg-(--tone)" />
            <span className="grid text-center">
              <span aria-hidden className="invisible col-start-1 row-start-1 font-medium">
                {labels[priority]}
              </span>
              <span className="col-start-1 row-start-1">{labels[priority]}</span>
            </span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  );
}

function SavedFiles({ files, disabled, onRemove }: { files: AttachedFile[]; disabled: boolean; onRemove: (id: string) => void }) {
  const lang = useLang();
  const t = FILES[lang];

  return (
    <ul aria-label={t.files} className="flex flex-wrap gap-2">
      {files.map((file) => (
        <li key={file.id} className="flex h-10 max-w-full min-w-0 items-center gap-2.5 rounded-[14px] border border-border bg-card pr-1.5 pl-3.5 text-[15px]">
          <HugeiconsIcon icon={File02Icon} size={18} strokeWidth={1.8} aria-hidden className="shrink-0 text-muted-foreground" />
          <span className="max-w-56 truncate">{file.name}</span>
          <span className="shrink-0 text-[14px] text-muted-foreground tabular-nums">{formatSize(file.size, lang)}</span>
          <Button type="button" variant="ghost" size="icon-xs" disabled={disabled} onClick={() => onRemove(file.id)} aria-label={t.remove(file.name)}>
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} aria-hidden />
          </Button>
        </li>
      ))}
    </ul>
  );
}
