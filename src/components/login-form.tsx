"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { GoogleMark } from "@/components/google-mark";
import { MicrosoftMark } from "@/components/microsoft-mark";
import { buttonClass, inputClass, labelClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { CONTACT_EMAIL } from "@/lib/nav";

const full = `${buttonClass} w-full`;
const outline = `${full} border`;
const textButton = "h-auto border-0 px-0 text-[15px] font-normal underline-offset-4 focus-visible:underline focus-visible:ring-0";

function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
}

const NO_ACCOUNT = "There’s no portal account for that address yet. Start a project to get one.";

const ERRORS: Record<string, string> = {
  brief_required: NO_ACCOUNT,
  signup_disabled: NO_ACCOUNT,
  new_user_signup_disabled: NO_ACCOUNT,
  INVALID_TOKEN: "That sign-in link has expired or was already used. Ask for a new one below.",
};

type Provider = "google" | "microsoft";
const PROVIDER_LABEL: Record<Provider, string> = { google: "Google", microsoft: "Microsoft" };

type Message = { kind: "error" | "info"; text: string } | null;

export function LoginForm({ google, microsoft }: { google: boolean; microsoft: boolean }) {
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const urlError = searchParams.get("error");
  const [message, setMessage] = useState<Message>(
    urlError ? { kind: "error", text: ERRORS[urlError] ?? "Signing in didn’t work. Please try again." } : null,
  );
  const [pending, setPending] = useState<null | "password" | "link">(null);
  const [step, setStep] = useState<"credentials" | "two-factor" | "link-sent">("credentials");
  const [sentTo, setSentTo] = useState("");
  const emailRef = useRef<HTMLInputElement>(null);


  function social(provider: Provider, configured: boolean) {
    if (!configured) {
      setMessage({ kind: "info", text: `${PROVIDER_LABEL[provider]} sign-in isn’t set up yet. Please use your email instead.` });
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
        text: error.status === 401 ? "That email and password don’t match." : (error.message ?? "Something went wrong. Please try again."),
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
      setMessage({ kind: "error", text: "Enter your email first, then request a sign-in link." });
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
        text: error.status === 429 ? "Too many requests. Wait a minute and try again." : "Couldn’t send the link. Please try again.",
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
          <p className="text-[22px] leading-tight">Check your inbox</p>
          <p className="mt-3 text-[15px] leading-normal text-muted-foreground">
            If there’s a portal account for <span className="text-ink">{sentTo}</span>, a sign-in link is on its way.
            It works once, for 15 minutes.
          </p>
          <p className="mt-3 text-[14px] leading-normal text-muted-foreground">Nothing there after a minute? Check your spam folder.</p>
        </div>
        <Button type="button" onClick={() => setStep("credentials")} variant="outline" size="lg" className={outline}>
          Back to sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Button type="button" onClick={() => social("google", google)} variant="outline" size="lg" className={outline}>
          <GoogleMark />
          Continue with Google
        </Button>
        <Button type="button" onClick={() => social("microsoft", microsoft)} variant="outline" size="lg" className={outline}>
          <MicrosoftMark />
          Continue with Microsoft
        </Button>
      </div>
      <FieldSeparator className="my-0 text-[13px] *:data-[slot=field-separator-content]:px-3">or with your email</FieldSeparator>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="email" className={labelClass}>
            Email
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
            Password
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
          {pending === "password" ? "Signing in…" : "Sign in"}
        </Button>
        <p className="text-center text-[14px] leading-normal text-muted-foreground">
          Forgot your password, or never set one?
          <br />
          <Button type="button" onClick={sendLink} disabled={pending !== null} variant="link" className={textButton}>
            {pending === "link" ? "Sending…" : "Email me a sign-in link"}
          </Button>
        </p>
      </form>
      <div className="mt-4 border-t border-hair pt-8 text-center">
        <p className="text-[15px] font-medium">New to Monolinie?</p>
        <p className="mx-auto mt-1.5 max-w-[24em] text-[14px] leading-normal text-muted-foreground">
          Portal accounts are created when you start a project. Describe what you have in mind and yours is set up with it.
        </p>
        <Link href="/start" className="group/start mt-4 inline-flex items-center gap-1 text-[15px] text-ink">
          Start a project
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
        Trouble signing in?{" "}
        <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
          {CONTACT_EMAIL}
        </a>
      </p>
    </div>
  );
}

function TwoFactorStep({ next, onBack }: { next: string; onBack: () => void }) {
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
          ? "Too many attempts. Wait a few minutes, then sign in again."
          : error.code === "INVALID_TWO_FACTOR_COOKIE"
            ? "This sign-in has expired. Go back and enter your password again."
            : "That code isn’t right. Check it and try again.",
      );
      return;
    }
    window.location.replace(next);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <p className="text-center text-[16px] leading-normal text-muted-foreground">
        {mode === "totp"
          ? "Enter the 6-digit code from your authenticator app."
          : "Enter one of the backup codes you saved when you set up two-factor authentication."}
      </p>
      <Field>
        <FieldLabel htmlFor="code" className={labelClass}>
          {mode === "totp" ? "Code" : "Backup code"}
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
          Don’t ask again on this device for 30 days
        </FieldLabel>
      </Field>
      {error && (
        <FieldError className="text-[14px]">{error}</FieldError>
      )}
      <Button type="submit" disabled={pending} size="lg" className={`${full} mt-2`}>
        {pending ? "Checking…" : "Verify"}
      </Button>
      <div className="flex justify-between gap-4">
        <Button type="button" onClick={onBack} variant="link" className={textButton}>
          Back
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
          {mode === "totp" ? "Use a backup code" : "Use your authenticator app"}
        </Button>
      </div>
    </form>
  );
}
