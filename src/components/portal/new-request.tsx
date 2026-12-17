"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Field } from "@/components/start/brief-fields";
import { inputClass, textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { createRequest, type RequestField, type RequestResult } from "@/lib/request-actions";
import { cn } from "cn";

type Projects = { id: string; name: string }[];

export function NewRequest({ projects }: { projects: Projects }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
          New request
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>New request</DialogTitle>
        </DialogHeader>
        <RequestForm projects={projects} onSent={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function RequestForm({ projects, onSent }: { projects: Projects; onSent: () => void }) {
  const [error, setError] = useState<Extract<RequestResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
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
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await createRequest(data).catch(
            (): RequestResult => ({ ok: false, message: "That didn’t send. Check your connection and try again." }),
          );
          if (!result.ok) return setError(result);
          onSent();
          toast.success("Request sent");
        });
      }}
      className="flex flex-col gap-5"
    >
      {projects.length === 1 ? (
        <input type="hidden" name="projectId" value={projects[0].id} />
      ) : (
        <Field label="Project" name="projectId" error={message("projectId")}>
          <Select name="projectId" onValueChange={() => clearError("projectId")}>
            <SelectTrigger id="projectId" aria-invalid={Boolean(message("projectId"))} className={inputClass}>
              <SelectValue placeholder="Pick a project" />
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
      <Field label="What needs to change?" name="title" error={message("title")}>
        <Input
          id="title"
          name="title"
          maxLength={120}
          placeholder="e.g. Update the opening hours"
          aria-invalid={Boolean(message("title"))}
          className={inputClass}
        />
      </Field>
      <Field label="Details" name="description" optional error={message("description")} hint="For a fix, add the page and what you expected to happen.">
        <Textarea
          id="description"
          name="description"
          maxLength={5000}
          aria-invalid={Boolean(message("description"))}
          className={cn(textareaClass, "min-h-28")}
        />
      </Field>
      {error && !error.field && (
        <FieldError>{error.message}</FieldError>
      )}
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send request"}
        </Button>
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={pending}>
            Cancel
          </Button>
        </DialogClose>
      </DialogFooter>
    </form>
  );
}
