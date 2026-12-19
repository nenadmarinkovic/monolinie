"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { dismissWelcome } from "@/lib/welcome-actions";
import { HOW, PORTAL } from "@/text/portal";

export function WelcomeCard({ brief }: { brief: boolean }) {
  const t = useText(HOW).welcome;
  const p = useText(PORTAL);
  const [pending, startTransition] = useTransition();

  return (
    <Card className="py-6">
      <CardContent className="flex flex-col gap-5 px-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-[22px] leading-snug font-medium tracking-[-0.015em] text-balance">{brief ? t.briefTitle : t.title}</h2>
          <p className="max-w-[62ch] text-[16px] text-pretty text-muted-foreground">{brief ? t.briefDetail : t.detail}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" asChild>
            <Link href="/portal/how-it-works">{t.action}</Link>
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={pending}
            onClick={() => startTransition(() => dismissWelcome().catch(() => void toast.error(p.offline)))}
          >
            {t.dismiss}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
