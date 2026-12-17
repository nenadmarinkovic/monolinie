"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { QrCode } from "@/components/settings/qr-code";
import { authClient } from "@/lib/auth-client";
import { SETTINGS } from "@/text/settings";

type Stage =
  | { name: "idle" }
  | { name: "confirm"; action: "enable" | "disable" | "codes" }
  | { name: "scan"; uri: string; backupCodes: string[] }
  | { name: "codes"; backupCodes: string[] };

function secretFrom(uri: string) {
  return new URL(uri).searchParams.get("secret") ?? "";
}

export function TwoFactor({ enabled, hasPassword }: { enabled: boolean; hasPassword: boolean }) {
  const s = useText(SETTINGS);
  const t = s.twoFactor;
  const router = useRouter();
  const [stage, setStage] = useState<Stage>({ name: "idle" });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function passwordError(error: { code?: string }) {
    return error.code === "INVALID_PASSWORD" ? s.wrongPassword : s.failed;
  }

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
      if (data.method !== "totp") return setError(s.failed);
      setStage({ name: "scan", uri: data.totpURI, backupCodes: data.backupCodes });
      return;
    }
    if (action === "disable") {
      const { error } = await authClient.twoFactor.disable(body);
      setPending(false);
      if (error) return setError(passwordError(error));
      reset();
      toast.success(t.off);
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
    if (error) return setError(t.codeWrong);
    setStage({ name: "codes", backupCodes });
    toast.success(t.on);
  }

  if (stage.name === "confirm") {
    const label = { enable: t.continue, disable: t.turnOff, codes: t.createCodes }[stage.action];
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(stage.action, String(new FormData(e.currentTarget).get("password")));
        }}
      >
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="two-factor-password">{t.password}</FieldLabel>
            <Input id="two-factor-password" name="password" type="password" required autoComplete="current-password" autoFocus />
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex gap-2">
            <Button type="submit" variant={stage.action === "disable" ? "destructive" : "default"} disabled={pending}>
              {pending ? s.checking : label}
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              {s.cancel}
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
              <p>{t.scan}</p>
              <p className="text-muted-foreground">{t.key}</p>
              <code className="w-fit rounded-md bg-muted px-2 py-1 font-mono text-[14px] break-all select-all">{secretFrom(stage.uri)}</code>
            </div>
          </div>
          <Field>
            <FieldLabel htmlFor="two-factor-code">{t.code}</FieldLabel>
            <Input
              id="two-factor-code"
              name="code"
              required
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="\s*\d{3}\s*\d{3}\s*"
              className="max-w-40 tracking-[0.2em] tabular-nums"
            />
            <FieldDescription>{t.codeHint}</FieldDescription>
          </Field>
          {error && <FieldError>{error}</FieldError>}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? s.checking : t.turnOn}
            </Button>
            <Button type="button" variant="ghost" onClick={reset}>
              {s.cancel}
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
          {t.save}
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
              toast.success(t.copied);
            }}
          >
            {t.copy}
          </Button>
          <Button
            onClick={() => {
              reset();
              router.refresh();
            }}
          >
            {t.done}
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
            {t.setUp}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="flex items-start gap-2 text-[15px] leading-normal text-pretty">
        <span aria-hidden className="mt-[0.45em] size-2 shrink-0 rounded-full bg-[#76b05c]" />
        {t.active}
      </p>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => start("codes")} disabled={pending}>
          {t.newCodes}
        </Button>
        <Button variant="destructive" onClick={() => start("disable")} disabled={pending}>
          {t.turnOff}
        </Button>
      </div>
    </div>
  );
}
