"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { COMMON } from "@/text/common";
import { cn } from "cn";

export function SignOutButton({ className }: { className?: string }) {
  const t = useText(COMMON);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      await authClient.signOut();
      router.refresh();
    });
  }

  return (
    <Button type="button" variant="ghost" onClick={signOut} disabled={pending} className={cn("border-0 font-normal", className)}>
      {t.signOut}
    </Button>
  );
}
