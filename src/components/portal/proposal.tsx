"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { Field } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { StatusDot } from "@/components/portal/status-badge";
import { inputClass, labelClass, textareaClass } from "@/components/start/styles";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_TONE } from "@/lib/project-meta";
import { acceptProposal, declineProposal, type ProposalField, type ProposalResult, saveProposal } from "@/lib/proposal-actions";
import { INVOICES, PORTAL, PROPOSAL } from "@/text/portal";
import { cn } from "cn";

type Terms = { price: string | null; scope: string | null; deadline: string | null };

function Summary({ price, scope, deadline }: Terms) {
  const t = useText(PROPOSAL);
  if (!price && !scope && !deadline) return <p className="text-[16px] text-muted-foreground">{t.noDetails}</p>;
  return (
    <div className="flex flex-col gap-5">
      {(price || deadline) && (
        <dl className="flex flex-wrap gap-x-10 gap-y-4">
          {price && (
            <div className="flex flex-col gap-1">
              <dt className="text-[14px] text-muted-foreground">{t.price}</dt>
              <dd className="font-serif text-[30px] leading-none tracking-[-0.01em] tabular-nums">{price}</dd>
            </div>
          )}
          {deadline && (
            <div className="flex flex-col gap-1">
              <dt className="text-[14px] text-muted-foreground">{t.delivery}</dt>
              <dd className="font-serif text-[30px] leading-none tracking-[-0.01em]">{deadline}</dd>
            </div>
          )}
        </dl>
      )}
      {scope && (
        <div className="flex flex-col gap-2">
          <p className="text-[14px] text-muted-foreground">{t.scope}</p>
          <p className="max-w-[68ch] text-[16px] leading-relaxed whitespace-pre-line sm:text-[17px]">{scope}</p>
        </div>
      )}
    </div>
  );
}

export function ProposalPanel({ projectId, sent, ...terms }: Terms & { projectId: string; sent: string | null }) {
  const t = useText(PROPOSAL);
  const p = useText(PORTAL);
  const [pending, startTransition] = useTransition();

  function accept() {
    startTransition(async () => {
      const result = await acceptProposal(projectId).catch((): ProposalResult => ({ ok: false, message: p.notSent }));
      if (result.ok) toast.success(t.accepted);
      else toast.error(result.message);
    });
  }

  return (
    <Card className={cn("gap-0 py-6 ring-1 ring-[color-mix(in_oklab,var(--tone)_45%,transparent)]", STATUS_TONE.PROPOSAL)}>
      <CardContent className="flex flex-col gap-6 px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="flex items-center gap-2.5 text-[18px] font-medium">
            <StatusDot tone={STATUS_TONE.PROPOSAL} />
            {t.title}
          </h2>
          {sent && <span className="text-[15px] text-muted-foreground">{t.sentOn(sent)}</span>}
        </div>
        <Summary {...terms} />
        <div className="flex flex-wrap gap-3">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button disabled={pending}>
                <HugeiconsIcon icon={Tick02Icon} strokeWidth={1.8} data-icon="inline-start" />
                {t.accept}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t.acceptTitle}</AlertDialogTitle>
                <AlertDialogDescription>{t.acceptDetail(terms.price)}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
                <AlertDialogAction onClick={accept}>{t.accept}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <Button variant="secondary" asChild>
            <Link href={`/portal/messages?project=${projectId}`}>
              {t.ask}
              <HugeiconsIcon icon={ArrowRight02Icon} strokeWidth={1.8} data-icon="inline-end" />
            </Link>
          </Button>
          <Decline projectId={projectId} />
        </div>
      </CardContent>
    </Card>
  );
}

function Decline({ projectId }: { projectId: string }) {
  const t = useText(PROPOSAL);
  const p = useText(PORTAL);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <Dialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
      <DialogTrigger asChild>
        <Button variant="ghost" className="text-muted-foreground hover:text-foreground sm:ml-auto">
          {t.decline}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.declineTitle}</DialogTitle>
          <DialogDescription>{t.declineDetail}</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            startTransition(async () => {
              const result = await declineProposal(projectId, data).catch((): ProposalResult => ({ ok: false, message: p.notSent }));
              if (!result.ok) return void toast.error(result.message);
              setOpen(false);
              toast.success(t.declined);
            });
          }}
          className="flex flex-col gap-5"
        >
          <div className="flex flex-col gap-2">
            <Label htmlFor="decline-note" className={labelClass}>
              {t.declineLabel}
            </Label>
            <Textarea id="decline-note" name="note" maxLength={5000} placeholder={t.declineHint} className={cn(textareaClass, "min-h-28")} />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="secondary" disabled={pending}>
                {p.cancel}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending ? p.sending : t.declineAction}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function AgreedScope({ accepted, ...terms }: Terms & { accepted: string | null }) {
  const t = useText(PROPOSAL);
  return (
    <Card className="gap-5 py-6">
      <CardContent className="flex flex-col gap-5 px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-[18px] font-medium">{t.agreed}</h2>
          {accepted && <span className="text-[15px] text-muted-foreground">{t.acceptedOn(accepted)}</span>}
        </div>
        <Summary {...terms} />
      </CardContent>
    </Card>
  );
}

export function ProposalEditor({
  projectId,
  out,
  price,
  scope,
  deadline,
}: {
  projectId: string;
  out: boolean;
  price: string;
  scope: string;
  deadline: string | null;
}) {
  const t = useText(PROPOSAL);
  const p = useText(PORTAL);
  const i = useText(INVOICES);
  const [error, setError] = useState<Extract<ProposalResult, { ok: false }> | null>(null);
  const [pending, startTransition] = useTransition();
  const message = (field: ProposalField) => (error?.field === field ? error.message : undefined);

  function submit(form: HTMLFormElement, send: boolean) {
    const data = new FormData(form);
    startTransition(async () => {
      const result = await saveProposal(projectId, data, send).catch((): ProposalResult => ({ ok: false, message: p.offline }));
      if (!result.ok) return setError(result);
      setError(null);
      toast.success(out ? t.updated : send ? t.sentToast : t.saved);
    });
  }

  return (
    <Card className={cn("gap-0 py-6", out && "ring-1 ring-[color-mix(in_oklab,var(--tone)_45%,transparent)]", STATUS_TONE.PROPOSAL)}>
      <CardContent className="px-6">
        <form
          noValidate
          onChange={() => error && setError(null)}
          onSubmit={(event) => {
            event.preventDefault();
            if (pending) return;
            const submitter = (event.nativeEvent as SubmitEvent).submitter;
            submit(event.currentTarget, !out && submitter?.getAttribute("value") === "send");
          }}
          className="flex flex-col gap-5"
        >
          <div>
            <h2 className="flex items-center gap-2.5 text-[18px] font-medium">
              <StatusDot tone={STATUS_TONE.PROPOSAL} />
              {t.title}
            </h2>
            <p className="mt-1.5 max-w-[60ch] text-[15px] text-pretty text-muted-foreground">{out ? t.outHint : t.draftHint}</p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label={t.price} name="price" error={message("price")} hint={t.priceHint}>
              <Input
                id="price"
                name="price"
                inputMode="decimal"
                autoComplete="off"
                defaultValue={price}
                placeholder={i.amountExample}
                aria-invalid={Boolean(message("price"))}
                className={inputClass}
              />
            </Field>
            <Field label={t.delivery} name="deadline" error={message("deadline")} optional>
              <DateField id="deadline" name="deadline" defaultValue={deadline} invalid={Boolean(message("deadline"))} />
            </Field>
          </div>
          <Field label={t.scope} name="proposal" error={message("proposal")} hint={t.scopeHint}>
            <Textarea
              id="proposal"
              name="proposal"
              maxLength={5000}
              defaultValue={scope}
              aria-invalid={Boolean(message("proposal"))}
              className={cn(textareaClass, "min-h-44")}
            />
          </Field>
          {error && !error.field && <FieldError>{error.message}</FieldError>}
          <div className="flex flex-wrap justify-end gap-3">
            {out ? (
              <Button type="submit" disabled={pending}>
                {pending ? p.sending : t.update}
              </Button>
            ) : (
              <>
                <Button type="submit" variant="secondary" name="intent" value="save" disabled={pending}>
                  {t.save}
                </Button>
                <Button type="submit" name="intent" value="send" disabled={pending}>
                  {pending ? p.sending : t.send}
                </Button>
              </>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
