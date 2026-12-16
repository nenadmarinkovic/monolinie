"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const input =
  "h-12 w-full rounded-xl bg-tile px-4 text-[16px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] outline-none transition-shadow placeholder:text-muted-foreground/70 focus:shadow-[inset_0_0_0_1px_var(--ink)] aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]";

const button =
  "inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-full text-[15px] font-medium outline-none transition-[background-color,opacity,scale] duration-200 ease-out select-none focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-[0.99] disabled:cursor-default disabled:opacity-60 motion-reduce:active:scale-100";

function safeNext(raw: string | null) {
  return raw && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/portal";
}

export function LoginForm({ google }: { google: boolean }) {
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    const { error } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (error) {
      setError(error.status === 401 ? "That email and password don’t match." : (error.message ?? "Something went wrong. Please try again."));
      setPending(false);
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-6">
      {google && (
        <>
          <button
            type="button"
            onClick={() => authClient.signIn.social({ provider: "google", callbackURL: next, errorCallbackURL: "/login" })}
            className={`${button} bg-tile text-ink shadow-[inset_0_0_0_1px_var(--hair)] hover:bg-ink/4`}
          >
            Continue with Google
          </button>
          <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
            <span className="h-px flex-1 bg-hair" />
            or
            <span className="h-px flex-1 bg-hair" />
          </div>
        </>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className="text-[14px] text-muted-foreground">Email</span>
          <input name="email" type="email" required autoComplete="email" aria-invalid={Boolean(error)} className={input} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[14px] text-muted-foreground">Password</span>
          <input
            name="password"
            type="password"
            required
            autoComplete="current-password"
            aria-invalid={Boolean(error)}
            className={input}
          />
        </label>
        {error && (
          <p role="alert" className="text-[14px] text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className={`${button} mt-2 bg-ink text-ground hover:bg-ink/88`}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="text-[14px] text-muted-foreground">
        No account yet? The studio sets one up when your project starts.{" "}
        <a href="mailto:hello@monolinie.com" className="text-ink underline decoration-hair underline-offset-4 hover:decoration-ink">
          Get in touch
        </a>
      </p>
    </div>
  );
}
