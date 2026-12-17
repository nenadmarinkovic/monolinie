"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { CONTACT_EMAIL } from "@/lib/nav";
import { SETTINGS } from "@/text/settings";

export function DeleteAccount({ blocked, hasPassword }: { blocked: boolean; hasPassword: boolean }) {
  const s = useText(SETTINGS);
  const t = s.remove;
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (blocked) {
    return (
      <p className="text-[15px] text-muted-foreground">
        {t.blockedBefore}{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-foreground transition-colors hover:text-muted-foreground">
          {CONTACT_EMAIL}
        </a>
        {t.blockedAfter}
      </p>
    );
  }

  if (!confirming) {
    return (
      <Button variant="destructive" onClick={() => setConfirming(true)}>
        {t.action}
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
          ? s.wrongPassword
          : error.code === "SESSION_EXPIRED"
            ? t.sessionExpired
            : t.failed,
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
            <FieldLabel htmlFor="delete-password">{t.confirm}</FieldLabel>
            <Input id="delete-password" name="password" type="password" required autoComplete="current-password" autoFocus />
            <FieldDescription>{t.permanent}</FieldDescription>
          </Field>
        ) : (
          <p className="text-[15px] text-muted-foreground">{t.permanent}</p>
        )}
        {error && <FieldError>{error}</FieldError>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="destructive" disabled={pending}>
            {pending ? t.deleting : t.final}
          </Button>
          <Button type="button" variant="ghost" onClick={() => setConfirming(false)} disabled={pending}>
            {s.cancel}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
