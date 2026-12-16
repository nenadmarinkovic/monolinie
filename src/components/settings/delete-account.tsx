"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { CONTACT_EMAIL } from "@/lib/nav";

export function DeleteAccount({ blocked, hasPassword }: { blocked: boolean; hasPassword: boolean }) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (blocked) {
    return (
      <p className="text-sm text-muted-foreground">
        Your account has projects and invoices the studio has to keep, so it can’t be deleted here. Write to{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-foreground transition-colors hover:text-muted-foreground">
          {CONTACT_EMAIL}
        </a>{" "}
        and we’ll close it for you.
      </p>
    );
  }

  if (!confirming) {
    return (
      <Button variant="destructive" onClick={() => setConfirming(true)}>
        Delete account
      </Button>
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = hasPassword ? String(new FormData(e.currentTarget).get("password")) : undefined;
    setPending(true);
    setError(null);
    const { error } = await authClient.deleteUser(password ? { password } : {});
    if (error) {
      setPending(false);
      setError(
        error.code === "INVALID_PASSWORD"
          ? "That password is incorrect."
          : error.code === "SESSION_EXPIRED"
            ? "For your safety, sign out and back in, then try again."
            : (error.message ?? "Couldn’t delete your account."),
      );
      return;
    }
    router.push("/login");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        {hasPassword ? (
          <Field>
            <FieldLabel htmlFor="delete-password">Enter your password to confirm</FieldLabel>
            <Input id="delete-password" name="password" type="password" required autoComplete="current-password" autoFocus />
            <FieldDescription>Your account and sign-in details are removed permanently.</FieldDescription>
          </Field>
        ) : (
          <p className="text-sm text-muted-foreground">Your account and sign-in details are removed permanently.</p>
        )}
        {error && <FieldError>{error}</FieldError>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="destructive" disabled={pending}>
            {pending ? "Deleting…" : "Delete my account"}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirming(false)} disabled={pending}>
            Cancel
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
