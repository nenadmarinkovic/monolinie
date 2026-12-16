"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function OtherSessions() {
  const [pending, setPending] = useState(false);

  async function signOutOthers() {
    setPending(true);
    const { error } = await authClient.revokeOtherSessions();
    setPending(false);
    if (error) {
      toast.error(error.message ?? "Couldn’t sign out other devices.");
      return;
    }
    toast.success("Signed out of all other devices");
  }

  return (
    <Button variant="outline" onClick={signOutOthers} disabled={pending}>
      {pending ? "Signing out…" : "Sign out other devices"}
    </Button>
  );
}
