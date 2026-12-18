"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon, Delete02Icon, Flag02Icon, MoreHorizontalIcon, PencilEdit02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useLang, useText } from "@/components/lang-provider";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import { Grip, SortableList, useSortableItem } from "@/components/portal/sortable";
import { Field } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { inputClass, textareaClass } from "@/components/start/styles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { MilestoneStatus } from "@/generated/prisma/enums";
import { deleteMilestone, type ManageResult, reorderMilestones, saveMilestone, setMilestoneStatus } from "@/lib/manage-actions";
import { formatDate, progress } from "@/lib/project-meta";
import { LABELS } from "@/text/labels";
import { MILESTONES, PORTAL, PROJECT } from "@/text/portal";
import { cn } from "cn";
import { EmptyNote } from "@/components/portal/empty-note";

export type EditableMilestone = {
  id: string;
  title: string;
  description: string | null;
  status: MilestoneStatus;
  dueDate: string | null;
};

const ICON_BUTTON = "border-0 text-muted-foreground hover:text-ink";

export function MilestoneEditor({ projectId, milestones, bare }: { projectId: string; milestones: EditableMilestone[]; bare?: boolean }) {
  const t = useText(MILESTONES);
  const p = useText(PORTAL);
  const { done: doneOf } = useText(PROJECT);
  const [items, setItems] = useState(milestones);
  const [seen, setSeen] = useState(milestones);
  const [editing, setEditing] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  if (seen !== milestones) {
    setSeen(milestones);
    setItems(milestones);
  }

  const { done, total, percent } = progress(items);

  function change(next: EditableMilestone[], action: () => Promise<ManageResult>) {
    setItems(next);
    startTransition(async () => {
      const result = await action().catch((): ManageResult => ({ ok: false, message: p.offline }));
      if (result.ok) return;
      setItems(milestones);
      toast.error(result.message);
    });
  }

  const Root = bare ? "div" : Card;

  return (
    <Root className={bare ? "-mx-6 flex flex-col gap-5" : "gap-5 py-6"}>
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          {p.milestones}
          {total > 0 && (
            <span className="text-[15px] font-normal text-muted-foreground tabular-nums">
              {doneOf(done, total)}
            </span>
          )}
        </CardTitle>
        {total > 0 && <Progress value={percent} className="mt-3" aria-label={p.complete(percent)} />}
      </CardHeader>
      <CardContent className="flex flex-col gap-3 px-6">
        {total === 0 && (
          <EmptyNote icon={Flag02Icon}>{t.empty}</EmptyNote>
        )}
        <SortableList
          ids={items.map((item) => item.id)}
          label={(id) => items.find((item) => item.id === id)?.title ?? t.one}
          overlay={(id) => {
            const item = items.find((other) => other.id === id);
            return item && <MilestoneLifted milestone={item} />;
          }}
          onReorder={(ids) =>
            change(
              ids.map((id) => items.find((item) => item.id === id)!),
              () => reorderMilestones(projectId, ids),
            )
          }
        >
          <ol className="-mx-3 flex flex-col">
            {items.map((item) => (
                <MilestoneRow
                  key={item.id}
                  milestone={item}
                  onEdit={() => setEditing(item.id)}
                  onDelete={() =>
                    change(
                      items.filter((other) => other.id !== item.id),
                      () => deleteMilestone(projectId, item.id),
                    )
                  }
                  onStatus={(status) =>
                    change(
                      items.map((other) => (other.id === item.id ? { ...other, status } : other)),
                      () => setMilestoneStatus(projectId, item.id, status),
                    )
                  }
                />
            ))}
          </ol>
        </SortableList>
        <Button variant="secondary" size="sm" className="self-start" onClick={() => setEditing("new")}>
          <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
          {t.add}
        </Button>
        <Dialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
          <DialogContent className="pb-0 sm:max-w-lg">
            <DialogHeader className="pr-8">
              <DialogTitle>{editing === "new" ? t.add : t.editTitle}</DialogTitle>
            </DialogHeader>
            {editing !== null && (
              <MilestoneForm
                key={editing}
                projectId={projectId}
                milestone={items.find((item) => item.id === editing)}
                onClose={() => setEditing(null)}
              />
            )}
          </DialogContent>
        </Dialog>
      </CardContent>
    </Root>
  );
}

function MilestoneRow({
  milestone,
  onEdit,
  onDelete,
  onStatus,
}: {
  milestone: EditableMilestone;
  onEdit: () => void;
  onDelete: () => void;
  onStatus: (status: MilestoneStatus) => void;
}) {
  const { setNodeRef, setActivatorNodeRef, style, handle, dragging } = useSortableItem(milestone.id);

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn("rounded-xl transition-[background-color,box-shadow] duration-200", dragging && "bg-foreground/[0.035] shadow-[inset_0_0_0_1px_var(--hair)]")}
    >
      <RowBody
        milestone={milestone}
        onEdit={onEdit}
        onDelete={onDelete}
        onStatus={onStatus}
        handleRef={setActivatorNodeRef}
        handle={handle}
        className={cn(dragging && "invisible")}
      />
    </li>
  );
}

function MilestoneLifted({ milestone }: { milestone: EditableMilestone }) {
  return (
    <div inert className="drag-lift cursor-grabbing rounded-xl bg-card">
      <RowBody milestone={milestone} onEdit={() => {}} onDelete={() => {}} onStatus={() => {}} />
    </div>
  );
}

function RowBody({
  milestone,
  onEdit,
  onDelete,
  onStatus,
  handleRef,
  handle,
  className,
}: {
  milestone: EditableMilestone;
  onEdit: () => void;
  onDelete: () => void;
  onStatus: (status: MilestoneStatus) => void;
  handleRef?: (node: HTMLElement | null) => void;
  handle?: ReturnType<typeof useSortableItem>["handle"];
  className?: string;
}) {
  const lang = useLang();
  const t = MILESTONES[lang];
  const stages = LABELS[lang].milestone;
  const p = PORTAL[lang];
  const [deleting, setDeleting] = useState(false);

  return (
    <div className={cn("flex origin-left items-start gap-2 py-2 pr-2 pl-1 transition-[scale] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] has-[[data-grip]:active]:scale-[0.985] has-[[data-grip]:active]:duration-100 motion-reduce:transition-none motion-reduce:has-[[data-grip]:active]:scale-100", className)}>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        ref={handleRef}
        data-grip
        {...handle}
        aria-label={t.move(milestone.title)}
        className={cn(ICON_BUTTON, "cursor-grab touch-none hover:bg-foreground/[0.06] active:cursor-grabbing active:not-aria-[haspopup]:scale-100")}
      >
        <Grip className="size-4.5" />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t.changeStatus(stages[milestone.status], milestone.title)}
            className={ICON_BUTTON}
          >
            <MilestoneIcon status={milestone.status} />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44 rounded-xl p-1.5">
          {Object.values(MilestoneStatus).map((status) => (
            <DropdownMenuItem key={status} onSelect={() => status !== milestone.status && onStatus(status)} className="h-9 gap-2.5 rounded-lg px-2">
              <MilestoneIcon status={status} className="size-4.5" />
              {stages[status]}
              {status === milestone.status && <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden className="ml-auto size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-0.5 pt-1 pl-1 sm:flex-row sm:items-baseline sm:justify-between">
        <div className="min-w-0">
          <p className={cn("text-[16px] font-medium wrap-anywhere sm:text-[17px]", milestone.status === "UPCOMING" && "text-muted-foreground")}>{milestone.title}</p>
          {milestone.description && <p className="mt-0.5 text-[15px] wrap-anywhere text-muted-foreground">{milestone.description}</p>}
        </div>
        <p className="shrink-0 text-[15px] text-muted-foreground tabular-nums">
          {milestone.dueDate ? formatDate(new Date(milestone.dueDate), lang) : t.noDate}
        </p>
      </div>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon-sm" aria-label={t.actions(milestone.title)} className={ICON_BUTTON}>
            <HugeiconsIcon icon={MoreHorizontalIcon} strokeWidth={1.8} aria-hidden className="size-4.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onSelect={onEdit}>
            <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} aria-hidden />
            {t.edit}
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onSelect={() => setDeleting(true)} className="[--danger:var(--delete)]">
            <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden />
            {t.delete}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <AlertDialog open={deleting} onOpenChange={setDeleting}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
            <AlertDialogDescription>{t.deleteDetail(milestone.title)}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={onDelete}>
              {t.deleteAction}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function MilestoneForm({
  projectId,
  milestone,
  onClose,
}: {
  projectId: string;
  milestone?: EditableMilestone;
  onClose: () => void;
}) {
  const t = useText(MILESTONES);
  const p = useText(PORTAL);
  const [error, setError] = useState<Extract<ManageResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
  const message = (field: "title" | "description" | "dueDate") => (error?.field === field ? error.message : undefined);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
          const result = await saveMilestone(projectId, milestone?.id ?? null, data).catch((): ManageResult => ({ ok: false, message: p.offline }));
          if (result.ok) onClose();
          else setError(result);
        });
      }}
      className="flex flex-col gap-4"
    >
      <Field label={t.title} name="title" error={message("title")}>
        <Input
          id="title"
          name="title"
          autoFocus
          defaultValue={milestone?.title}
          maxLength={120}
          placeholder={t.example}
          aria-invalid={Boolean(message("title"))}
          className={inputClass}
        />
      </Field>
      <Field label={t.description} name="description" optional error={message("description")}>
        <Textarea
          id="description"
          name="description"
          defaultValue={milestone?.description ?? undefined}
          maxLength={500}
          aria-invalid={Boolean(message("description"))}
          className={cn(textareaClass, "min-h-20")}
        />
      </Field>
      <Field label={t.dueDate} name="dueDate" optional error={message("dueDate")}>
        <DateField id="dueDate" name="dueDate" past defaultValue={milestone?.dueDate} invalid={Boolean(message("dueDate"))} />
      </Field>
      {error && !error.field && (
        <FieldError>{error.message}</FieldError>
      )}
      <DialogFooter className="sticky bottom-0 -mx-6 mt-1 border-t border-border bg-popover px-6 py-4">
        <DialogClose asChild>
          <Button type="button" variant="secondary" disabled={pending}>
            {p.cancel}
          </Button>
        </DialogClose>
        <Button type="submit" disabled={pending}>
          {pending ? t.saving : milestone ? t.save : t.addShort}
        </Button>
      </DialogFooter>
    </form>
  );
}
