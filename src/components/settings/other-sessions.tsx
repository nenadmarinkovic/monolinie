"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { SETTINGS } from "@/text/settings";

export function OtherSessions() {
  const t = useText(SETTINGS).devices;
  const [pending, setPending] = useState(false);

  async function signOutOthers() {
    setPending(true);
    const { error } = await authClient.revokeOtherSessions();
    setPending(false);
    if (error) {
      toast.error(t.failed);
      return;
    }
    toast.success(t.done);
  }

  return (
    <Button variant="outline" onClick={signOutOthers} disabled={pending}>
      {pending ? t.pending : t.action}
    </Button>
  );
}
