"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Field } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { inputClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createInvoice, type InvoiceField, type InvoiceResult } from "@/lib/invoice-actions";
import { MAX_PDF_MB } from "@/lib/invoice-meta";
import { cn } from "cn";

type Projects = { id: string; name: string }[];

const PAYMENT_DAYS = 14;

function defaultDue() {
  const date = new Date();
  date.setDate(date.getDate() + PAYMENT_DAYS);
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

export function NewInvoice({ projects }: { projects: Projects }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
          New invoice
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} onInteractOutside={(event) => event.preventDefault()}>
        <DialogHeader>
          <DialogTitle>New invoice</DialogTitle>
        </DialogHeader>
        <InvoiceForm projects={projects} onSent={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function InvoiceForm({ projects, onSent }: { projects: Projects; onSent: () => void }) {
  const [due] = useState(defaultDue);
  const [error, setError] = useState<Extract<InvoiceResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
  const message = (field: InvoiceField) => (error?.field === field ? error.message : undefined);

  function clearError(field: string) {
    if (error?.field === field) setError(null);
  }

  return (
    <form
      noValidate
      onChange={(event) => {
        const target = event.nativeEvent.target;
        if (target instanceof HTMLInputElement) clearError(target.name);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const file = data.get("file");
        if (file instanceof File && file.size > MAX_PDF_MB * 1024 * 1024) {
          return setError({ ok: false, field: "file", message: `Keep the PDF under ${MAX_PDF_MB} MB.` });
        }
        startTransition(async () => {
          const result = await createInvoice(data).catch(
            (): InvoiceResult => ({ ok: false, message: "That didn’t send. Check your connection and try again." }),
          );
          if (!result.ok) return setError(result);
          onSent();
          toast.success("Invoice sent");
        });
      }}
      className="flex min-w-0 flex-col gap-5"
    >
      <Field label="Project" name="projectId" error={message("projectId")}>
        <Select name="projectId" defaultValue={projects.length === 1 ? projects[0].id : undefined} onValueChange={() => clearError("projectId")}>
          <SelectTrigger id="projectId" aria-invalid={Boolean(message("projectId"))} className={cn(inputClass, "text-left *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate")}>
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
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Invoice number" name="number" error={message("number")}>
          <Input id="number" name="number" maxLength={40} autoComplete="off" aria-invalid={Boolean(message("number"))} className={inputClass} />
        </Field>
        <Field label="Total in euros" name="amount" error={message("amount")}>
          <Input
            id="amount"
            name="amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="e.g. 1,500.00"
            aria-invalid={Boolean(message("amount"))}
            className={inputClass}
          />
        </Field>
      </div>
      <Field label="Due date" name="dueDate" error={message("dueDate")}>
        <DateField id="dueDate" name="dueDate" past defaultValue={due} invalid={Boolean(message("dueDate"))} onChange={() => clearError("dueDate")} />
      </Field>
      <Field label="PDF" name="file" error={message("file")} hint="The client gets an email as soon as it’s sent.">
        <Input
          id="file"
          name="file"
          type="file"
          accept="application/pdf,.pdf"
          aria-invalid={Boolean(message("file"))}
          className={cn(inputClass, "cursor-pointer py-2.75 file:mr-3 file:cursor-pointer file:text-[15px]")}
        />
      </Field>
      {error && !error.field && <FieldError>{error.message}</FieldError>}
      <DialogFooter>
        <Button type="submit" disabled={pending}>
          {pending ? "Sending…" : "Send invoice"}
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
