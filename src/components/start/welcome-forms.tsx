"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { addToExistingAccount, createProfile, prepareGoogleSignUp, type ProfileState } from "@/lib/brief-actions";
import { GoogleMark } from "@/components/google-mark";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel, FieldSeparator } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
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
        setSignInError("Your profile is ready, but automatic sign-in didn’t work.");
        return;
      }
      window.location.replace(target);
    });
  }, [state]);

  if (state.status === "created") {
    return signInError ? (
      <div className="flex flex-col gap-6">
        <FieldError>{signInError}</FieldError>
        <Button size="lg" className={`${buttonClass} w-full`} asChild>
          <a href={`/login?next=${encodeURIComponent(`/portal/projects/${state.projectId}`)}`}>Sign in</a>
        </Button>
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
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={continueWithGoogle}
            disabled={googlePending}
            className={`${buttonClass} w-full border`}
          >
            <GoogleMark />
            {googlePending ? "Opening Google…" : "Continue with Google"}
          </Button>
          {googleMessage && (
            <FieldError className="-mt-2 text-[14px]">{googleMessage}</FieldError>
          )}
          <FieldSeparator className="my-0 text-[13px] *:data-[slot=field-separator-content]:px-3">or set a password</FieldSeparator>
        </>
      )}
      <form onSubmit={onSubmit} className="flex flex-col gap-5">
        <Field>
          <FieldLabel htmlFor="email" className={labelClass}>
            Email
          </FieldLabel>
          <Input id="email" value={email} disabled className={`${inputClass} text-muted-foreground`} />
        </Field>
        <Field>
          <FieldLabel htmlFor="name" className={labelClass}>
            Name
          </FieldLabel>
          <Input id="name" name="name" defaultValue={name} required autoComplete="name" className={inputClass} />
        </Field>
        <Field>
          <FieldLabel htmlFor="company" className={labelClass}>
            Company <span className="text-muted-foreground/60">· optional</span>
          </FieldLabel>
          <Input id="company" name="company" defaultValue={company ?? ""} autoComplete="organization" className={inputClass} />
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
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
          <FieldDescription className="mt-0 text-[13px]">At least 8 characters.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="confirm" className={labelClass}>
            Confirm password
          </FieldLabel>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            aria-invalid={Boolean(error)}
            className={inputClass}
          />
        </Field>
        {error && (
          <FieldError className="text-[14px]">{error}</FieldError>
        )}
        <Button type="submit" size="lg" disabled={pending} className={`${buttonClass} mt-2 w-full`}>
          {pending ? "Creating your profile…" : "Create profile and open project"}
        </Button>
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
    <Button type="submit" size="lg" disabled={pending} className={`${buttonClass} w-full`}>
      {pending ? "Adding…" : "Add project to my portal"}
    </Button>
  );
}
