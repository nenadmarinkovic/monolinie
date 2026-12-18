"use client";

import { useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Delete02Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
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
import { deleteInvoice } from "@/lib/invoice-actions";
import { INVOICES, PORTAL } from "@/text/portal";

export function DeleteInvoice({ invoiceId, number }: { invoiceId: string; number: string }) {
  const t = useText(INVOICES);
  const p = useText(PORTAL);
  const [pending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await deleteInvoice(invoiceId).catch(() => ({
        ok: false as const,
        message: t.deleteFailed,
      }));
      if (!result.ok) toast.error(result.message);
    });
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          disabled={pending}
          aria-label={t.deleteOne(number)}
          className="border-0 text-muted-foreground hover:text-ink"
        >
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={1.8} aria-hidden className="size-4.25" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.deleteTitle}</AlertDialogTitle>
          <AlertDialogDescription>{t.deleteDetail(number)}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>
            {t.deleteAction}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
