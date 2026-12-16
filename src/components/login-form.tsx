"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { GoogleMark } from "@/components/google-mark";
import { MicrosoftMark } from "@/components/microsoft-mark";
import { authClient } from "@/lib/auth-client";
import { CONTACT_EMAIL } from "@/lib/nav";

const input =
  "h-12 w-full rounded-xl bg-tile px-4 text-[16px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] outline-none transition-shadow placeholder:text-muted-foreground/70 focus:shadow-[inset_0_0_0_1px_var(--ink)] aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]";

const button =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium outline-none transition-[background-color,opacity,scale] duration-200 ease-out select-none focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-99 disabled:cursor-default disabled:opacity-60 motion-reduce:active:scale-100";

const secondary = `${button} bg-tile text-ink shadow-[inset_0_0_0_1px_var(--hair)] hover:bg-ink/4`;
const primary = `${button} bg-ink text-ground hover:bg-ink/88`;
const textButton = "cursor-pointer text-[15px] text-ink underline-offset-4 outline-none transition-colors hover:text-muted-foreground focus-visible:underline disabled:opacity-60";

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
        <button type="button" onClick={() => setStep("credentials")} className={secondary}>
          Back to sign in
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <button type="button" onClick={() => social("google", google)} className={secondary}>
          <GoogleMark />
          Continue with Google
        </button>
        <button type="button" onClick={() => social("microsoft", microsoft)} className={secondary}>
          <MicrosoftMark />
          Continue with Microsoft
        </button>
      </div>
      <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
        <span className="h-px flex-1 bg-hair" />
        or with your email
        <span className="h-px flex-1 bg-hair" />
      </div>
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="text-[14px] text-muted-foreground">Email</span>
          <input
            ref={emailRef}
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-invalid={message?.kind === "error"}
            className={input}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[14px] text-muted-foreground">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={message?.kind === "error"}
            className={input}
          />
        </label>
        {message && (
          <p role="alert" className={`text-[14px] ${message.kind === "error" ? "text-danger" : "text-muted-foreground"}`}>
            {message.text}
          </p>
        )}
        <button type="submit" disabled={pending !== null} className={`${primary} mt-2`}>
          {pending === "password" ? "Signing in…" : "Sign in"}
        </button>
        <p className="text-center text-[14px] leading-normal text-muted-foreground">
          Forgot your password, or never set one?
          <br />
          <button type="button" onClick={sendLink} disabled={pending !== null} className={textButton}>
            {pending === "link" ? "Sending…" : "Email me a sign-in link"}
          </button>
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
      <label className="flex flex-col gap-2">
        <span className="text-[14px] text-muted-foreground">{mode === "totp" ? "Code" : "Backup code"}</span>
        <input
          key={mode}
          name="code"
          required
          autoFocus
          autoComplete="one-time-code"
          inputMode={mode === "totp" ? "numeric" : "text"}
          pattern={mode === "totp" ? "\\s*\\d{3}\\s*\\d{3}\\s*" : undefined}
          aria-invalid={Boolean(error)}
          className={`${input} ${mode === "totp" ? "text-center tracking-[0.3em] tabular-nums" : ""}`}
        />
      </label>
      <label className="flex items-center gap-2.5 text-[15px]">
        <input type="checkbox" checked={trustDevice} onChange={(e) => setTrustDevice(e.target.checked)} className="size-4 accent-ink" />
        Don’t ask again on this device for 30 days
      </label>
      {error && (
        <p role="alert" className="text-[14px] text-danger">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className={`${primary} mt-2`}>
        {pending ? "Checking…" : "Verify"}
      </button>
      <div className="flex justify-between gap-4">
        <button type="button" onClick={onBack} className={textButton}>
          Back
        </button>
        <button
          type="button"
          onClick={() => {
            setMode(mode === "totp" ? "backup" : "totp");
            setError(null);
          }}
          className={textButton}
        >
          {mode === "totp" ? "Use a backup code" : "Use your authenticator app"}
        </button>
      </div>
    </form>
  );
}
