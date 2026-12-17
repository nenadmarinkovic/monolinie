"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { useLang, useText } from "@/components/lang-provider";
import { GoogleMark } from "@/components/google-mark";
import { MicrosoftMark } from "@/components/microsoft-mark";
import { buttonClass, inputClass, labelClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { sitePath } from "@/lib/i18n";
import { CONTACT_EMAIL } from "@/lib/nav";
import { LOGIN } from "@/text/auth";

const full = `${buttonClass} w-full`;
const outline = `${full} border`;
const textButton = "h-auto border-0 px-0 text-[15px] font-normal underline-offset-4 focus-visible:underline focus-visible:ring-0";

function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
}

const ERRORS: Record<string, "noAccount" | "linkExpired"> = {
  brief_required: "noAccount",
  signup_disabled: "noAccount",
  new_user_signup_disabled: "noAccount",
  INVALID_TOKEN: "linkExpired",
};

type Provider = "google" | "microsoft";
const PROVIDER_LABEL: Record<Provider, string> = { google: "Google", microsoft: "Microsoft" };

type Message = { kind: "error" | "info"; text: string } | null;

export function LoginForm({ google, microsoft }: { google: boolean; microsoft: boolean }) {
  const lang = useLang();
  const t = LOGIN[lang];
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const urlError = searchParams.get("error");
  const [message, setMessage] = useState<Message>(
    urlError ? { kind: "error", text: t[ERRORS[urlError] ?? "failed"] } : null,
  );
  const [pending, setPending] = useState<null | "password" | "link">(null);
  const [step, setStep] = useState<"credentials" | "two-factor" | "link-sent">("credentials");
  const [sentTo, setSentTo] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);


  function social(provider: Provider, configured: boolean) {
    if (!configured) {
      setMessage({ kind: "info", text: t.notSetUp(PROVIDER_LABEL[provider]) });
      return;
    }
    authClient.signIn.social({ provider, callbackURL: next, errorCallbackURL: "/login" });
  }


  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending("password");
    setMessage(null);
    const { data, error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      setMessage({
        kind: "error",
        text: error.status === 401 ? t.mismatch : error.status === 429 ? t.tooMany : t.failed,
      });
      setPending(null);
      return;
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      setPending(null);
      setStep("two-factor");
      return;
    }
    window.location.replace(next);
  }

  async function sendLink() {
    const field = emailRef.current;
    if (!field) return;
    if (!field.value || !field.checkValidity()) {
      setMessage({ kind: "error", text: t.emailFirst });
      field.focus();
      return;
    }
    setPending("link");
    setMessage(null);
    const { error } = await authClient.signIn.magicLink({
      email: field.value,
      callbackURL: next,
      errorCallbackURL: "/login",
    });
    setPending(null);
    if (error) {
      setMessage({
        kind: "error",
        text: error.status === 429 ? t.tooMany : t.linkFailed,
      });
      return;
    }
    setSentTo(field.value);
    setStep("link-sent");
  }

  if (step === "two-factor") {
    return <TwoFactorStep next={next} onBack={() => setStep("credentials")} />;
  }

  if (step === "link-sent") {
    return (
      <div className="flex flex-col gap-6 rounded-2xl bg-tile px-6 py-7 text-center shadow-[inset_0_0_0_1px_var(--hair)]">
        <div>
          <p className="text-[22px] leading-tight">{t.sent.title}</p>
          <p className="mt-3 text-[15px] leading-normal text-muted-foreground">
            {t.sent.before}
            <span className="text-ink">{sentTo}</span>
            {t.sent.after}
          </p>
          <p className="mt-3 text-[14px] leading-normal text-muted-foreground">{t.sent.missing}</p>
        </div>
        <Button type="button" onClick={() => setStep("credentials")} variant="outline" size="lg" className={outline}>
          {t.sent.back}
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button type="button" onClick={() => social("google", google)} variant="outline" size="lg" className={outline}>
          <GoogleMark />
          {t.continueWith(PROVIDER_LABEL.google)}
        </Button>
        <Button type="button" onClick={() => social("microsoft", microsoft)} variant="outline" size="lg" className={outline}>
          <MicrosoftMark />
          {t.continueWith(PROVIDER_LABEL.microsoft)}
        </Button>
      </div>
      <FieldSeparator className="my-0 text-[13px] *:data-[slot=field-separator-content]:px-3">{t.orEmail}</FieldSeparator>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="email" className={labelClass}>
            {t.email}
          </FieldLabel>
          <Input
            id="email"
            ref={emailRef}
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={message?.kind === "error"}
            className={inputClass}
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="password" className={labelClass}>
            {t.password}
          </FieldLabel>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={message?.kind === "error"}
            className={inputClass}
          />
        </Field>
        {message &&
          (message.kind === "error" ? (
            <FieldError className="text-[14px]">{message.text}</FieldError>
          ) : (
            <FieldDescription role="status" className="mt-0 text-[14px]">
              {message.text}
            </FieldDescription>
          ))}
        <Button type="submit" disabled={pending !== null} size="lg" className={`${full} mt-2`}>
          {pending === "password" ? t.signingIn : t.signIn}
        </Button>
        <p className="text-center text-[14px] leading-normal text-muted-foreground">
          {t.forgot}
          <br />
          <Button type="button" onClick={sendLink} disabled={pending !== null} variant="link" className={textButton}>
            {pending === "link" ? t.sending : t.sendLink}
          </Button>
        </p>
      </form>
      <div className="mt-4 border-t border-hair pt-8 text-center">
        <p className="text-[15px] font-medium">{t.newTitle}</p>
        <p className="mx-auto mt-1.5 max-w-[24em] text-[14px] leading-normal text-muted-foreground">
          {t.newText}
        </p>
        <Link href={sitePath(lang, "/start")} className="group/start mt-4 inline-flex items-center gap-1 text-[15px] text-ink">
          {t.start}
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={16}
            strokeWidth={1.8}
            aria-hidden
            className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/start:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      </div>
      <p className="text-center text-[13px] text-muted-foreground">
        {t.trouble}{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
          {CONTACT_EMAIL}
        </a>
      </p>
    </div>
  );
}

function TwoFactorStep({ next, onBack }: { next: string; onBack: () => void }) {
  const t = useText(LOGIN);
  const [mode, setMode] = useState<"totp" | "backup">("totp");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [trustDevice, setTrustDevice] = useState(true);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code")).trim();
    setPending(true);
    setError(null);
    const { error } =
      mode === "totp"
        ? await authClient.twoFactor.verifyTotp({ code: code.replace(/\s/g, ""), trustDevice })
        : await authClient.twoFactor.verifyBackupCode({ code, trustDevice });
    if (error) {
      setPending(false);
      setError(
        error.code === "ACCOUNT_TEMPORARILY_LOCKED" || error.code === "TOO_MANY_ATTEMPTS_REQUEST_NEW_CODE"
          ? t.tooManyCodes
          : error.code === "INVALID_TWO_FACTOR_COOKIE"
            ? t.codeExpired
            : t.codeWrong,
      );
      return;
    }
    window.location.replace(next);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <p className="text-center text-[16px] leading-normal text-muted-foreground">
        {mode === "totp"
          ? t.codeIntro
          : t.backupIntro}
      </p>
      <Field>
        <FieldLabel htmlFor="code" className={labelClass}>
          {mode === "totp" ? t.code : t.backupCode}
        </FieldLabel>
        <Input
          id="code"
          key={mode}
          name="code"
          required
          autoFocus
          autoComplete="one-time-code"
          inputMode={mode === "totp" ? "numeric" : "text"}
          pattern={mode === "totp" ? "\\s*\\d{3}\\s*\\d{3}\\s*" : undefined}
          aria-invalid={Boolean(error)}
          className={`${inputClass} ${mode === "totp" ? "text-center tracking-[0.3em] tabular-nums" : ""}`}
        />
      </Field>
      <Field orientation="horizontal" className="gap-2.5">
        <Checkbox id="trust-device" checked={trustDevice} onCheckedChange={(checked) => setTrustDevice(checked === true)} />
        <FieldLabel htmlFor="trust-device" className="leading-normal font-normal">
          {t.trust}
        </FieldLabel>
      </Field>
      {error && (
        <FieldError className="text-[14px]">{error}</FieldError>
      )}
      <Button type="submit" disabled={pending} size="lg" className={`${full} mt-2`}>
        {pending ? t.checking : t.verify}
      </Button>
      <div className="flex justify-between gap-4">
        <Button type="button" onClick={onBack} variant="link" className={textButton}>
          {t.back}
        </Button>
        <Button
          type="button"
          onClick={() => {
            setMode(mode === "totp" ? "backup" : "totp");
            setError(null);
          }}
          variant="link"
          className={textButton}
        >
          {mode === "totp" ? t.useBackup : t.useApp}
        </Button>
      </div>
    </form>
  );
}
