"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { StatusDot } from "@/components/portal/status-badge";
import { textareaClass } from "@/components/start/styles";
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
import { Card, CardContent } from "@/components/ui/card";
import { FieldError } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { STATUS_TONE } from "@/lib/project-meta";
import { answerReview, type ReviewResult } from "@/lib/review-actions";
import { PORTAL, REVIEW } from "@/text/portal";
import { cn } from "cn";

export function ReviewPanel({ projectId, milestone, preview }: { projectId: string; milestone: string | null; preview: string | null }) {
  const t = useText(REVIEW);
  const p = useText(PORTAL);
  const [changes, setChanges] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function send(form: FormData) {
    startTransition(async () => {
      const result = await answerReview(projectId, form).catch((): ReviewResult => ({ ok: false, message: p.notSent }));
      if (!result.ok) {
        setError(result.message);
        if (form.get("decision") === "approve") toast.error(result.message);
        return;
      }
      toast.success(form.get("decision") === "approve" ? t.approved : t.changesSent);
    });
  }

  function approve() {
    const form = new FormData();
    form.set("decision", "approve");
    send(form);
  }

  return (
    <Card className={cn("gap-0 py-6 ring-1 ring-[color-mix(in_oklab,var(--tone)_45%,transparent)]", STATUS_TONE.REVIEW)}>
      <CardContent className="flex flex-col gap-5 px-6">
        <div>
          <h2 className="flex items-center gap-2.5 text-[18px] font-medium">
            <StatusDot tone={STATUS_TONE.REVIEW} />
            {t.title}
          </h2>
          <p className="mt-1.5 max-w-[60ch] text-[16px] text-pretty text-muted-foreground">{t.detail(milestone)}</p>
        </div>

        {!changes && (
          <div className="flex flex-wrap gap-3">
            {preview && (
              <Button variant="outline" asChild>
                <a href={`https://${preview}`} target="_blank" rel="noopener noreferrer">
                  {t.preview}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
                </a>
              </Button>
            )}
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button disabled={pending}>
                  <HugeiconsIcon icon={Tick02Icon} strokeWidth={1.8} data-icon="inline-start" />
                  {t.approve}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t.confirmTitle}</AlertDialogTitle>
                  <AlertDialogDescription>{t.confirmDetail(milestone)}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
                  <AlertDialogAction onClick={approve}>{t.approve}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            <Button variant="secondary" disabled={pending} onClick={() => setChanges(true)}>
              {t.changes}
            </Button>
          </div>
        )}

        {changes && (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              if (pending) return;
              const form = new FormData(event.currentTarget);
              form.set("decision", "changes");
              send(form);
            }}
            className="flex flex-col gap-3"
          >
            <Label htmlFor="review-note" className="text-[15px] font-medium">
              {t.changesLabel}
            </Label>
            <Textarea
              id="review-note"
              name="note"
              autoFocus
              maxLength={5000}
              placeholder={t.changesHint}
              aria-invalid={Boolean(error)}
              onChange={() => setError(null)}
              className={cn(textareaClass, "min-h-32")}
            />
            {error && <FieldError>{error}</FieldError>}
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={pending}>
                {pending ? p.sending : t.send}
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={pending}
                onClick={() => {
                  setChanges(false);
                  setError(null);
                }}
              >
                {p.cancel}
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
