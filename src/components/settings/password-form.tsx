"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

export function PasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [signOutOthers, setSignOutOthers] = useState(true);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const currentPassword = String(data.get("current"));
    const newPassword = String(data.get("new"));
    if (newPassword !== String(data.get("confirm"))) {
      setError("The new passwords don’t match.");
      return;
    }
    setPending(true);
    setError(null);
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword,
      revokeOtherSessions: signOutOthers,
    });
    setPending(false);
    if (error) {
      setError(error.code === "INVALID_PASSWORD" ? "Your current password is incorrect." : (error.message ?? "Couldn’t change your password."));
      return;
    }
    form.reset();
    toast.success("Password changed");
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="current">Current password</FieldLabel>
          <Input id="current" name="current" type="password" required autoComplete="current-password" />
        </Field>
        <Field>
          <FieldLabel htmlFor="new">New password</FieldLabel>
          <Input id="new" name="new" type="password" required minLength={8} autoComplete="new-password" />
          <FieldDescription>At least 8 characters.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm">Confirm new password</FieldLabel>
          <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" />
        </Field>
        <Field orientation="horizontal">
          <Checkbox id="sign-out-others" checked={signOutOthers} onCheckedChange={(v) => setSignOutOthers(v === true)} />
          <FieldLabel htmlFor="sign-out-others" className="font-normal">
            Sign out of other devices
          </FieldLabel>
        </Field>
        {error && <FieldError>{error}</FieldError>}
        <div>
          <Button type="submit" disabled={pending}>
            {pending ? "Changing…" : "Change password"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
