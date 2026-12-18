"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Alert02Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { useText } from "@/components/lang-provider";
import { inputClass, labelClass, textareaClass } from "@/components/start/styles";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { type DeleteProjectResult, deleteProject } from "@/lib/project-actions";
import { CLIENT_REASONS, STUDIO_REASONS } from "@/lib/project-meta";
import { BRIEF } from "@/text/start";
import { LABELS } from "@/text/labels";
import { PORTAL, PROJECT } from "@/text/portal";
import { cn } from "cn";

export function DeleteProject({ projectId, name, studio }: { projectId: string; name: string; studio: boolean }) {
  const t = useText(PROJECT);
  const p = useText(PORTAL);
  const b = useText(BRIEF);
  const reasons = useText(LABELS).deleteReason;
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        setOpen(next);
        setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="hover:border-(--delete-text)/40 hover:text-(--delete-text)">
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} data-icon="inline-start" />
          {t.delete}
        </Button>
      </DialogTrigger>
      <DialogContent className="pb-0 sm:max-w-xl">
        <DialogHeader className="pr-8">
          <DialogTitle>{t.deleteTitle(name)}</DialogTitle>
          <DialogDescription>{studio ? t.deleteTellClient : t.deleteTellStudio}</DialogDescription>
        </DialogHeader>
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
          className="flex min-w-0 flex-col gap-6"
        >
          <Alert className="gap-y-0.5 rounded-2xl bg-[color-mix(in_oklab,var(--delete)_8%,transparent)] px-4 py-3.5 text-[15px] leading-normal shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--delete)_18%,transparent)] has-[>svg]:gap-x-3 *:[svg]:translate-y-px *:[svg]:text-(--delete-text)">
            <HugeiconsIcon icon={Alert02Icon} strokeWidth={1.8} aria-hidden className="size-5" />
            <AlertTitle>{t.deleteWarning}</AlertTitle>
            <AlertDescription>{t.deleteDetail}</AlertDescription>
          </Alert>
          <div className="flex flex-col gap-2.5">
            <Label htmlFor="delete-reason" className={labelClass}>
              {t.reason} <span className="text-muted-foreground/60">{b.optional}</span>
            </Label>
            <Select name="reason">
              <SelectTrigger id="delete-reason" className={inputClass}>
                <SelectValue placeholder={t.pickReason} />
              </SelectTrigger>
              <SelectContent>
                {(studio ? STUDIO_REASONS : CLIENT_REASONS).map((reason) => (
                  <SelectItem key={reason} value={reason}>
                    {reasons[reason]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2.5">
            <Label htmlFor="delete-note" className={labelClass}>
              {t.note} <span className="text-muted-foreground/60">{b.optional}</span>
            </Label>
            <Textarea id="delete-note" name="note" maxLength={1000} className={cn(textareaClass, "min-h-24")} />
          </div>
          {error && <FieldError>{error}</FieldError>}
          <DialogFooter className="sticky bottom-0 -mx-6 border-t border-border bg-popover px-6 py-4">
            <DialogClose asChild>
              <Button type="button" variant="secondary" disabled={pending}>
                {p.cancel}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} className="bg-(--delete) text-(--delete-ink) hover:bg-(--delete-hover) focus-visible:ring-(--delete-text)/30">
              {pending ? t.deleting : t.deleteAction}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
