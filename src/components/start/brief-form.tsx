"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon, CheckmarkCircle02Icon, CircleIcon, Mail01Icon } from "@hugeicons/core-free-icons";
import { type BriefField, type BriefState, submitBrief } from "@/lib/brief-actions";
import { BudgetPills, Field, Step, StepHeading, StepNav, TypeTiles } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { buttonClass, inputClass, textareaClass } from "@/components/start/styles";
import { BODY } from "@/components/site/styles";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CONTACT_EMAIL } from "@/lib/nav";

const initialState: BriefState = { status: "idle" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const NEXT = [
  { status: "done", title: "Brief sent", detail: "Thanks. That’s everything for now." },
  { status: "current", title: "Confirm your email", detail: "Open the link and your project space opens in the client portal." },
  { status: "upcoming", title: "Your brief is read", detail: "By the person who will build it." },
  { status: "upcoming", title: "You get a reply", detail: "With questions or a first proposal, usually within one working day." },
] as const;

const PROGRESS = {
  done: { icon: CheckmarkCircle02Icon, className: "mt-1.75 text-foreground" },
  current: { icon: Mail01Icon, className: "mt-1.25 text-foreground" },
  upcoming: { icon: CircleIcon, className: "mt-1.75 text-muted-foreground/60" },
};

const STEPS = [
  { key: "type", label: "Project", title: "What do you need?", intro: "New or a redesign, pick the closest match. If it’s a mix, pick the biggest part." },
  { key: "about", label: "Details", title: "What is it about?", intro: "Rough ideas are welcome. Open questions can be sorted out later." },
  { key: "scope", label: "Scope", title: "Budget and timing.", intro: "Both optional. A rough range helps to suggest the right scope." },
  { key: "you", label: "You", title: "Your contact details.", intro: "You’ll get a link by email to confirm. No account needed yet." },
] as const;

const FIELD_STEP: Record<BriefField, number> = {
  type: 0,
  typeOther: 0,
  projectName: 1,
  summary: 1,
  goals: 1,
  budget: 2,
  deadline: 2,
  name: 3,
  email: 3,
  company: 3,
};

const dateDisplay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

type Props = {
  types: { value: string; label: string }[];
  budgets: readonly string[];
};

type Errors = Partial<Record<BriefField, string>>;

function value(form: HTMLFormElement | null, name: string) {
  const entry = form ? new FormData(form).get(name) : null;
  return typeof entry === "string" ? entry.trim() : "";
}

function checkStep(step: number, form: HTMLFormElement | null): Errors {
  const errors: Errors = {};
  if (step === 0) {
    if (!value(form, "type")) errors.type = "Pick what you need to continue.";
    else if (value(form, "type") === "OTHER" && !value(form, "typeOther")) errors.typeOther = "Describe what you have in mind.";
  }
  if (step === 1) {
    if (!value(form, "projectName")) errors.projectName = "Give the project a working title.";
    if (!value(form, "summary")) errors.summary = "Describe what it’s about.";
  }
  if (step === 3) {
    if (!value(form, "name")) errors.name = "Enter your name.";
    if (!EMAIL.test(value(form, "email"))) errors.email = "Enter a valid email address.";
  }
  return errors;
}

export function BriefForm({ types, budgets }: Props) {
  const [state, action, pending] = useActionState(submitBrief, initialState);
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [localErrors, setLocalErrors] = useState<Errors>({});
  const [seen, setSeen] = useState(state);
  const [recap, setRecap] = useState<Record<string, string>>({});
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const serverErrors: Errors = state.status === "error" ? state.errors : {};
  if (seen !== state) {
    setSeen(state);
    if (state.status === "error") {
      const first = Math.min(...Object.keys(state.errors).map((f) => FIELD_STEP[f as BriefField]), step);
      setStep(first);
      setLocalErrors({});
    }
  }
  const errors: Errors = { ...serverErrors, ...localErrors };

  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: false });
  }, [step]);

  useEffect(() => {
    if (state.status !== "sent") return;
    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: "start" });
  }, [state.status]);

  function go(next: number) {
    moved.current = true;
    if (next === STEPS.length - 1) {
      const data = formRef.current ? new FormData(formRef.current) : null;
      setRecap(Object.fromEntries([...(data?.entries() ?? [])].map(([k, v]) => [k, String(v).trim()])));
    }
    setStep(next);
    setReached((r) => Math.max(r, next));
  }

  function next() {
    const found = checkStep(step, formRef.current);
    setLocalErrors(found);
    if (Object.keys(found).length) return;
    go(step + 1);
  }

  function clearError(field: string) {
    if (field in localErrors) {
      const rest = { ...localErrors };
      delete rest[field as BriefField];
      setLocalErrors(rest);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    const found = checkStep(step, e.currentTarget);
    setLocalErrors(found);
    if (Object.keys(found).length) return;
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        <h2
          ref={sentRef}
          tabIndex={-1}
          className="scroll-mt-[calc(var(--head)+2.5rem)] font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] tracking-[-0.02em] outline-none lg:-mt-1"
        >
          Check your inbox.
        </h2>
        <p className={`mt-4 max-w-136 text-pretty ${BODY}`}>
          A confirmation link is on its way to <span className="font-medium wrap-anywhere text-ink">{state.email}</span>. Open it within 7&nbsp;days to
          start your project.
        </p>

        <ol className="mt-[clamp(36px,4vw,56px)] flex flex-col">
          {NEXT.map((item, n) => {
            const { icon, className } = PROGRESS[item.status];
            const last = n === NEXT.length - 1;
            return (
              <li key={item.title} className="relative flex gap-4 pb-7 last:pb-0">
                {!last && <span aria-hidden className={`absolute top-9 -bottom-0.5 left-3 w-0.5 -translate-x-1/2 rounded-full ${item.status === "done" ? "bg-ink" : "bg-input"}`} />}
                <span aria-hidden className="size-6 shrink-0">
                  <HugeiconsIcon icon={icon} size={24} strokeWidth={1.6} className={className} />
                </span>
                <div className="min-w-0">
                  <p className={`flex items-center gap-2.5 text-[18px] leading-7 font-medium ${item.status === "upcoming" ? "text-muted-foreground" : ""}`}>
                    {item.title}
                    {item.status === "current" && (
                      <Badge className="h-5.5 px-2.5 text-[12px] leading-none tracking-[0.01em]">Now</Badge>
                    )}
                  </p>
                  <p className="mt-0.5 text-[16px] leading-normal text-pretty text-muted-foreground">{item.detail}</p>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-[clamp(32px,3.4vw,48px)] border-t border-hair pt-5 text-[15px] leading-normal text-pretty text-muted-foreground">
          No email after a few minutes? Check your spam folder, or write to{" "}
          <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
            {CONTACT_EMAIL}
          </a>
          .
        </p>
      </div>
    );
  }

  const current = STEPS[step];
  const typeLabel = (recap.type === "OTHER" && recap.typeOther) || types.find((t) => t.value === recap.type)?.label;
  const deadline = recap.deadline ? dateDisplay.format(new Date(`${recap.deadline}T00:00:00`)) : null;
  const goals = (recap.goals ?? "").split("\n").map((line) => line.trim()).filter(Boolean);

  return (
    <form
      ref={formRef}
      onSubmit={onSubmit}
      onChange={(e) => {
        const target = e.nativeEvent.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) clearError(target.name);
      }}
      noValidate
      className="flex flex-col"
    >
      <StepNav steps={STEPS} step={step} reached={reached} onGo={go} />
      <StepHeading ref={headingRef} title={current.title} intro={current.intro} />

      <Step active={step === 0}>
        <TypeTiles
          types={types}
          errors={errors}
          onClearError={clearError}
          onSelect={(value) => {
            if (value !== "OTHER") setTimeout(() => go(1), 220);
          }}
        />
      </Step>

      <Step active={step === 1}>
        <div className="flex flex-col gap-6">
          <Field label="Working title" name="projectName" error={errors.projectName}>
            <Input
              id="projectName"
              name="projectName"
              required
              maxLength={120}
              placeholder="e.g. New website for the bakery"
              aria-invalid={Boolean(errors.projectName)}
              className={inputClass}
            />
          </Field>
          <Field label="What is it, and who is it for?" name="summary" error={errors.summary} hint="What should it do, and what exists today?">
            <Textarea
              id="summary"
              name="summary"
              required
              maxLength={5000}
              aria-invalid={Boolean(errors.summary)}
              className={`${textareaClass} min-h-44`}
            />
          </Field>
          <Field label="Goals" name="goals" optional error={errors.goals} hint="One per line: what should be true when it’s done?">
            <Textarea
              id="goals"
              name="goals"
              maxLength={5000}
              aria-invalid={Boolean(errors.goals)}
              className={textareaClass}
            />
          </Field>
        </div>
      </Step>

      <Step active={step === 2}>
        <div className="flex flex-col gap-10">
          <BudgetPills budgets={budgets} error={errors.budget} />
          <div className="max-w-80">
            <Field label="Ideal launch date" name="deadline" optional error={errors.deadline}>
              <DateField id="deadline" name="deadline" invalid={Boolean(errors.deadline)} onChange={() => clearError("deadline")} />
            </Field>
          </div>
        </div>
      </Step>

      <Step active={step === 3}>
        <div className="flex flex-col gap-10">
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 max-sm:grid-cols-1">
            <Field label="Name" name="name" error={errors.name}>
              <Input id="name" name="name" required autoComplete="name" aria-invalid={Boolean(errors.name)} className={inputClass} />
            </Field>
            <Field label="Email" name="email" error={errors.email}>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                className={inputClass}
              />
            </Field>
            <div className="col-span-full">
              <Field label="Company" name="company" optional error={errors.company}>
                <Input id="company" name="company" autoComplete="organization" aria-invalid={Boolean(errors.company)} className={inputClass} />
              </Field>
            </div>
          </div>

          <dl className="flex flex-col divide-y divide-hair rounded-[20px] bg-tile px-5 py-1">
            {[
              { label: "Type", value: typeLabel, step: 0 },
              { label: "Project", value: recap.projectName, step: 1 },
              { label: "Summary", value: recap.summary, step: 1, multiline: true },
              { label: "Goals", value: goals.join(" · ") || "None yet", step: 1, multiline: true },
              { label: "Budget", value: recap.budget || "Not sure yet", step: 2 },
              { label: "Launch", value: deadline ?? "No date yet", step: 2 },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline gap-4 py-3">
                <dt className="w-20 shrink-0 text-[14px] text-muted-foreground">{row.label}</dt>
                <dd className={`min-w-0 flex-1 text-[15px] ${row.multiline ? "line-clamp-2 leading-snug" : "truncate"}`}>{row.value}</dd>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => go(row.step)}
                  aria-label={`Edit ${row.label.toLowerCase()}`}
                  className="h-auto border-0 px-0 text-[14px] font-normal text-muted-foreground underline-offset-4 hover:text-ink focus-visible:underline focus-visible:ring-0"
                >
                  Edit
                </Button>
              </div>
            ))}
          </dl>
        </div>
      </Step>

      <input name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden />

      {state.status === "error" && state.message && (
        <FieldError className="mt-8">{state.message}</FieldError>
      )}

      <div className="mt-[clamp(40px,4.6vw,64px)] flex items-center justify-between gap-4">
        {step > 0 ? (
          <Button
            type="button"
            size="lg"
            variant="secondary"
            onClick={() => go(step - 1)}
            className={`${buttonClass} h-14 px-7.5 text-[16px]`}
          >
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              strokeWidth={1.8}
              aria-hidden
              className="size-4.5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/button:-translate-x-0.5 motion-reduce:transition-none"
            />
            Back
          </Button>
        ) : (
          <span />
        )}
        <Button type="submit" size="lg" disabled={pending} className={`${buttonClass} h-14 px-7.5 text-[16px]`}>
          {step === STEPS.length - 1 ? (pending ? "Sending…" : "Send brief") : step === 2 ? "Continue" : "Next"}
          {!pending && (
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              strokeWidth={1.8}
              aria-hidden
              className="size-5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/button:translate-x-1 motion-reduce:transition-none"
            />
          )}
        </Button>
      </div>
    </form>
  );
}
