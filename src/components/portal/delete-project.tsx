"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { useText } from "@/components/lang-provider";
import { labelClass, textareaClass } from "@/components/start/styles";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { type DeleteProjectResult, deleteProject } from "@/lib/project-actions";
import { CLIENT_REASONS, STUDIO_REASONS } from "@/lib/project-meta";
import { LABELS } from "@/text/labels";
import { PORTAL, PROJECT } from "@/text/portal";
import { cn } from "cn";

export function DeleteProject({ projectId, name, studio }: { projectId: string; name: string; studio: boolean }) {
  const t = useText(PROJECT);
  const p = useText(PORTAL);
  const reasons = useText(LABELS).deleteReason;
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setError(null);
      }}
    >
      <AlertDialogTrigger asChild>
        <button
          type="button"
          className="inline-flex cursor-pointer items-center gap-2 self-start rounded-sm px-1 text-[15px] text-muted-foreground transition-colors outline-none hover:text-(--delete-text) focus-visible:ring-3 focus-visible:ring-ring"
        >
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden className="size-4.25" />
          {t.delete}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent className="sm:max-w-lg">
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await deleteProject(projectId, data).catch((): DeleteProjectResult => ({ ok: false, message: p.offline }));
              if (!result.ok) setError(result.message);
            });
          }}
          className="flex flex-col gap-6"
        >
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle(name)}</AlertDialogTitle>
            <AlertDialogDescription>
              {t.deleteDetail} {studio ? t.deleteTellClient : t.deleteTellStudio}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <fieldset className="flex flex-col">
            <legend className={cn(labelClass, "mb-2.5")}>{t.reason}</legend>
            <div className="flex flex-wrap gap-2">
              {(studio ? STUDIO_REASONS : CLIENT_REASONS).map((reason) => (
                <label key={reason} className="cursor-pointer">
                  <input type="radio" name="reason" value={reason} className="peer sr-only" />
                  <span className="flex h-9 items-center rounded-full px-4 text-[15px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--hair-strong)] transition-[color,background-color,box-shadow] peer-checked:bg-ink peer-checked:text-ground peer-checked:shadow-none peer-focus-visible:ring-3 peer-focus-visible:ring-ring hover:text-foreground motion-reduce:transition-none">
                    {reasons[reason]}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-col gap-2.5">
            <Label htmlFor="delete-note" className={labelClass}>
              {t.note}
            </Label>
            <Textarea id="delete-note" name="note" maxLength={1000} className={cn(textareaClass, "min-h-24")} />
          </div>
          {error && <FieldError>{error}</FieldError>}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>{p.cancel}</AlertDialogCancel>
            <Button type="submit" disabled={pending} className="bg-(--delete) text-(--delete-ink) hover:bg-(--delete-hover) focus-visible:ring-(--delete-text)/30">
              {pending ? t.deleting : t.deleteAction}
            </Button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
