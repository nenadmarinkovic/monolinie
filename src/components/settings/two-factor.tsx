"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { QrCode } from "@/components/settings/qr-code";
import { authClient } from "@/lib/auth-client";

type Stage =
  | { name: "idle" }
  | { name: "confirm"; action: "enable" | "disable" | "codes" }
  | { name: "scan"; uri: string; backupCodes: string[] }
  | { name: "codes"; backupCodes: string[] };

function secretFrom(uri: string) {
  return new URL(uri).searchParams.get("secret") ?? "";
}

function passwordError(error: { code?: string; message?: string }) {
  return error.code === "INVALID_PASSWORD" ? "That password is incorrect." : (error.message ?? "Something went wrong. Please try again.");
}

export function TwoFactor({ enabled, hasPassword }: { enabled: boolean; hasPassword: boolean }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ name: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function reset() {
    setStage({ name: "idle" });
    setError(null);
  }

  async function run(action: "enable" | "disable" | "codes", password?: string) {
    setPending(true);
    setError(null);
    const body = password ? { password } : {};
    if (action === "enable") {
      const { data, error } = await authClient.twoFactor.enable(body);
      setPending(false);
      if (error) return setError(passwordError(error));
      if (data.method !== "totp") return setError("Something went wrong. Please try again.");
      setStage({ name: "scan", uri: data.totpURI, backupCodes: data.backupCodes });
      return;
    }
    if (action === "disable") {
      const { error } = await authClient.twoFactor.disable(body);
      setPending(false);
      if (error) return setError(passwordError(error));
      reset();
      toast.success("Two-factor authentication turned off");
      router.refresh();
      return;
    }
    const { data, error } = await authClient.twoFactor.generateBackupCodes(body);
    setPending(false);
    if (error) return setError(passwordError(error));
    setStage({ name: "codes", backupCodes: data.backupCodes });
  }

  function start(action: "enable" | "disable" | "codes") {
    if (hasPassword) {
      setError(null);
      setStage({ name: "confirm", action });
      return;
    }
    run(action);
  }

  async function verify(e: React.FormEvent<HTMLFormElement>, backupCodes: string[]) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).replace(/\s/g, "");
    setPending(true);
    setError(null);
    const { error } = await authClient.twoFactor.verifyTotp({ code });
    setPending(false);
    if (error) return setError("That code isn’t right. Check your app and try again.");
    setStage({ name: "codes", backupCodes });
    toast.success("Two-factor authentication is on");
  }

  if (stage.name === "confirm") {
    const label = { enable: "Continue", disable: "Turn off", codes: "Create new codes" }[stage.action];
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(stage.action, String(new FormData(e.currentTarget).get("password")));
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="two-factor-password">Enter your password to continue</FieldLabel>
            <Input id="two-factor-password" name="password" type="password" required autoComplete="current-password" autoFocus />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex gap-2">
            <Button type="submit" variant={stage.action === "disable" ? "destructive" : "default"} disabled={pending}>
              {pending ? "Checking…" : label}
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              Cancel
            </Button>
          </div>
        </FieldGroup>
      </form>
    );
  }

  if (stage.name === "scan") {
    return (
      <form onSubmit={(e) => verify(e, stage.backupCodes)}>
        <FieldGroup>
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <QrCode value={stage.uri} className="size-40 shrink-0 rounded-lg ring-1 ring-border" />
            <div className="flex flex-col gap-2 text-[15px]">
              <p>Scan this code with an authenticator app, such as 1Password, Google Authenticator or your phone’s password manager.</p>
              <p className="text-muted-foreground">Can’t scan it? Enter this key instead:</p>
              <code className="w-fit rounded-md bg-muted px-2 py-1 font-mono text-[14px] break-all select-all">{secretFrom(stage.uri)}</code>
            </div>
          </div>
          <Field>
            <FieldLabel htmlFor="two-factor-code">Code from the app</FieldLabel>
            <Input
              id="two-factor-code"
              name="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\s*\d{3}\s*\d{3}\s*"
              className="max-w-40 tracking-[0.2em] tabular-nums"
            />
            <FieldDescription>Enter the 6-digit code to finish setting up.</FieldDescription>
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Checking…" : "Turn on"}
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              Cancel
            </Button>
          </div>
        </FieldGroup>
      </form>
    );
  }

  if (stage.name === "codes") {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-[15px]">
          Save these backup codes somewhere safe. Each one works once, if you lose access to your authenticator app.
        </p>
        <ul className="grid w-fit grid-cols-2 gap-x-8 gap-y-1.5 rounded-lg bg-muted px-5 py-4 font-mono text-[14px] tabular-nums select-all">
          {stage.backupCodes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={async () => {
              await navigator.clipboard.writeText(stage.backupCodes.join("\n"));
              toast.success("Backup codes copied");
            }}
          >
            Copy codes
          </Button>
          <Button
            onClick={() => {
              reset();
              router.refresh();
            }}
          >
            Done
          </Button>
        </div>
      </div>
    );
  }

  if (!enabled) {
    return (
      <div className="flex flex-col gap-3">
        {error && <FieldError>{error}</FieldError>}
        <div>
          <Button onClick={() => start("enable")} disabled={pending}>
            Set up two-factor authentication
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-start gap-2 text-[15px] leading-normal text-pretty">
        <span aria-hidden className="mt-[0.45em] size-2 shrink-0 rounded-full bg-[#76b05c]" />
        On. Signing in with your password also asks for a code from your authenticator app.
      </p>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => start("codes")} disabled={pending}>
          New backup codes
        </Button>
        <Button variant="destructive" onClick={() => start("disable")} disabled={pending}>
          Turn off
        </Button>
      </div>
    </div>
  );
}
