"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { addToExistingAccount, createProfile, prepareGoogleSignUp, type ProfileState } from "@/lib/brief-actions";
import { GoogleMark } from "@/components/google-mark";
import { authClient } from "@/lib/auth-client";
import { buttonClass, inputClass, labelClass } from "@/components/start/styles";

const initialState: ProfileState = { status: "idle" };

export function ProfileForm({
  token,
  email,
  name,
  company,
  google,
  googleError,
}: {
  token: string;
  email: string;
  name: string;
  company: string | null;
  google: boolean;
  googleError: string | null;
}) {
  const [state, action, pending] = useActionState(createProfile.bind(null, token), initialState);
  const [signInError, setSignInError] = useState<string | null>(null);
  const password = useRef("");
  const [googlePending, setGooglePending] = useState(false);
  const [googleMessage, setGoogleMessage] = useState(googleError);

  async function continueWithGoogle() {
    setGooglePending(true);
    setGoogleMessage(null);
    const prepared = await prepareGoogleSignUp(token);
    if (!prepared.ok) {
      setGoogleMessage(prepared.message);
      setGooglePending(false);
      return;
    }
    const { error } = await authClient.signIn.social({
      provider: "google",
      requestSignUp: true,
      loginHint: prepared.email,
      callbackURL: `/welcome/${token}`,
      errorCallbackURL: `/welcome/${token}?error=google`,
    });
    if (error) {
      setGoogleMessage(error.message ?? "Couldn’t reach Google. Please try again.");
      setGooglePending(false);
    }
  }

  useEffect(() => {
    if (state.status !== "created") return;
    const target = `/portal/projects/${state.projectId}`;
    authClient.signIn.email({ email: state.email, password: password.current }).then(({ error }) => {
      if (error) {
        setSignInError("Your profile is ready, but we couldn’t sign you in automatically.");
        return;
      }
      window.location.replace(target);
    });
  }, [state]);

  if (state.status === "created") {
    return signInError ? (
      <div className="flex flex-col gap-6">
        <p role="alert" className="text-[15px] text-danger">
          {signInError}
        </p>
        <a
          href={`/login?next=${encodeURIComponent(`/portal/projects/${state.projectId}`)}`}
          className={`${buttonClass} w-full bg-ink text-ground hover:bg-ink/88`}
        >
          Sign in
        </a>
      </div>
    ) : (
      <p role="status" className="text-[15px] text-muted-foreground">
        Opening your project…
      </p>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    password.current = String(data.get("password") ?? "");
    startTransition(() => action(data));
  }

  const error = state.status === "error" ? state.message : null;

  return (
    <div className="flex flex-col gap-6">
      {google && (
        <>
          <button
            type="button"
            onClick={continueWithGoogle}
            disabled={googlePending}
            className={`${buttonClass} w-full bg-tile text-ink shadow-[inset_0_0_0_1px_var(--hair)] hover:bg-ink/4`}
          >
            <GoogleMark />
            {googlePending ? "Opening Google…" : "Continue with Google"}
          </button>
          {googleMessage && (
            <p role="alert" className="-mt-2 text-[14px] text-danger">
              {googleMessage}
            </p>
          )}
          <div className="flex items-center gap-3 text-[13px] text-muted-foreground">
            <span className="h-px flex-1 bg-hair" />
            or set a password
            <span className="h-px flex-1 bg-hair" />
          </div>
        </>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Email</span>
          <input value={email} disabled className={`${inputClass} text-muted-foreground`} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Name</span>
          <input name="name" defaultValue={name} required autoComplete="name" className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>
            Company <span className="text-muted-foreground/60">· optional</span>
          </span>
          <input name="company" defaultValue={company ?? ""} autoComplete="organization" className={inputClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Password</span>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
          <span className="text-[13px] text-muted-foreground">At least 8 characters.</span>
        </label>
        <label className="flex flex-col gap-2">
          <span className={labelClass}>Confirm password</span>
          <input
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
        </label>
        {error && (
          <p role="alert" className="text-[14px] text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={pending} className={`${buttonClass} mt-2 w-full bg-ink text-ground hover:bg-ink/88`}>
          {pending ? "Creating your profile…" : "Create profile and open project"}
        </button>
      </form>
    </div>
  );
}

export function ExistingAccountForm({ token }: { token: string }) {
  return (
    <form action={addToExistingAccount.bind(null, token)}>
      <SubmitButton />
    </form>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${buttonClass} w-full bg-ink text-ground hover:bg-ink/88`}>
      {pending ? "Adding…" : "Add project to my portal"}
    </button>
  );
}
