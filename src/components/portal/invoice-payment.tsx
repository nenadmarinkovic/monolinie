"use client";

import { useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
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
import { paymentMissing, reportPayment } from "@/lib/invoice-actions";
import type { ManageResult } from "@/lib/manage-actions";
import { INVOICES, PORTAL } from "@/text/portal";

export function CopyValue({ label, value }: { label: string; value: string }) {
  const t = useText(INVOICES);
  const [copied, setCopied] = useState(false);

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={copied ? t.copied : t.copy(label)}
      onClick={async () => {
        await navigator.clipboard.writeText(value.replace(/\s+/g, ""));
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      }}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} strokeWidth={1.8} />
    </Button>
  );
}

export function ReportPayment({ invoiceId, number }: { invoiceId: string; number: string }) {
  const t = useText(INVOICES);
  const p = useText(PORTAL);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="secondary" size="sm" disabled={pending}>
          {t.report}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.reportTitle(number)}</AlertDialogTitle>
          <AlertDialogDescription>{t.reportDetail}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              startTransition(async () => {
                const result = await reportPayment(invoiceId).catch((): ManageResult => ({ ok: false, message: p.notSent }));
                if (result.ok) toast.success(t.reported);
                else toast.error(result.message);
              })
            }
          >
            {t.reportAction}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function PaymentMissing({ invoiceId, number }: { invoiceId: string; number: string }) {
  const t = useText(INVOICES);
  const p = useText(PORTAL);
  const [pending, startTransition] = useTransition();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" disabled={pending}>
          {t.notReceived}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t.notReceivedTitle(number)}</AlertDialogTitle>
          <AlertDialogDescription>{t.notReceivedDetail}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{p.cancel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() =>
              startTransition(async () => {
                const result = await paymentMissing(invoiceId).catch((): ManageResult => ({ ok: false, message: p.notSent }));
                if (!result.ok) toast.error(result.message);
              })
            }
          >
            {t.notReceivedAction}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
