"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { AttachButton, FileList, useUploads } from "@/components/portal/file-picker";
import { Field } from "@/components/start/brief-fields";
import { inputClass, textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createRequest, type RequestField, type RequestResult } from "@/lib/request-actions";
import { PORTAL, REQUESTS } from "@/text/portal";
import { cn } from "cn";

type Projects = { id: string; name: string }[];

export function NewRequest({ projects }: { projects: Projects }) {
  const t = useText(REQUESTS);
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
          {t.new}
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>{t.new}</DialogTitle>
        </DialogHeader>
        <RequestForm projects={projects} onSent={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function RequestForm({ projects, onSent }: { projects: Projects; onSent: () => void }) {
  const t = useText(REQUESTS);
  const p = useText(PORTAL);
  const [error, setError] = useState<Extract<RequestResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
  const files = useUploads();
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
          const result = await createRequest(data).catch(
            (): RequestResult => ({ ok: false, message: p.notSent }),
          );
          if (!result.ok) return setError(result);
          onSent();
          toast.success(t.sent);
        });
      }}
      {...files.receive}
      className="flex min-w-0 flex-col gap-5"
    >
      {projects.length === 1 ? (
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
      <Field label={t.what} name="title" error={message("title")}>
        <Input
          id="title"
          name="title"
          maxLength={120}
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
          aria-invalid={Boolean(message("description"))}
          className={cn(textareaClass, "min-h-28")}
        />
      </Field>
      <div className="flex min-w-0 flex-col items-start gap-3">
        <FileList {...files} disabled={pending} />
        <AttachButton {...files} disabled={pending} />
      </div>
      {error && !error.field && (
        <FieldError>{error.message}</FieldError>
      )}
      <DialogFooter>
        <Button type="submit" disabled={pending || files.uploading}>
          {pending ? p.sending : t.send}
        </Button>
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={pending}>
            {p.cancel}
          </Button>
        </DialogClose>
      </DialogFooter>
    </form>
  );
}
