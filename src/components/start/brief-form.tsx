"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  BrowserIcon,
  DashboardBrowsingIcon,
  Mail01Icon,
  MoreHorizontalCircle01Icon,
  PenTool03Icon,
  SmartPhone01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { type BriefField, type BriefState, submitBrief } from "@/lib/brief-actions";
import { DateField } from "@/components/start/date-field";
import { buttonClass, inputClass, labelClass, textareaClass } from "@/components/start/styles";

const initialState: BriefState = { status: "idle" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  { key: "type", label: "Project", title: "What are we making?", intro: "Pick the closest match. You can change it later." },
  { key: "about", label: "Details", title: "Tell us about it.", intro: "Rough ideas are welcome. We’ll ask about anything that’s unclear." },
  { key: "scope", label: "Scope", title: "Budget and timing.", intro: "Both optional. A rough range helps us suggest the right scope." },
  { key: "you", label: "You", title: "Where can we reach you?", intro: "We’ll email you a link to confirm. No account needed yet." },
] as const;

const FIELD_STEP: Record<BriefField, number> = {
  type: 0,
  projectName: 1,
  summary: 1,
  goals: 1,
  budget: 2,
  deadline: 2,
  name: 3,
  email: 3,
  company: 3,
};

const TYPE_DETAILS: Record<string, { icon: IconSvgElement; description: string }> = {
  WEBSITE: { icon: BrowserIcon, description: "A site for your business, portfolio or shop." },
  WEB_APP: { icon: DashboardBrowsingIcon, description: "A tool or platform that runs in the browser." },
  MOBILE_APP: { icon: SmartPhone01Icon, description: "An app for iPhone and Android." },
  DESIGN: { icon: PenTool03Icon, description: "Interface design, a brand or a prototype." },
  OTHER: { icon: MoreHorizontalCircle01Icon, description: "Something else, or you’re not sure yet." },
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
  if (step === 0 && !value(form, "type")) errors.type = "Pick what you need to continue.";
  if (step === 1) {
    if (!value(form, "projectName")) errors.projectName = "Give the project a working title.";
    if (!value(form, "summary")) errors.summary = "Tell us what it’s about.";
  }
  if (step === 3) {
    if (!value(form, "name")) errors.name = "Tell us your name.";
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
      <div role="status" className="flex flex-col items-start gap-6 animate-in fade-in-0 slide-in-from-bottom-2 duration-500">
        <span className="flex size-14 items-center justify-center rounded-full bg-ink text-ground">
          <HugeiconsIcon icon={Mail01Icon} size={24} strokeWidth={1.6} aria-hidden />
        </span>
        <h2 className="font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] tracking-[-0.02em]">Check your inbox.</h2>
        <p className="max-w-120 text-[clamp(17px,1.4vw,20px)] leading-normal text-muted-foreground">
          We sent a link to <span className="text-ink">{state.email}</span>. Open it to confirm your email, and your project opens
          in the client portal. The link works for 7 days.
        </p>
      </div>
    );
  }

  const current = STEPS[step];
  const typeLabel = types.find((t) => t.value === recap.type)?.label;
  const deadline = recap.deadline ? dateDisplay.format(new Date(`${recap.deadline}T00:00:00`)) : null;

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
      <nav aria-label="Steps" className="mb-[clamp(40px,5vw,64px)]">
        <ol className="grid grid-cols-4 gap-2">
          {STEPS.map((s, index) => {
            const done = index < step;
            const active = index === step;
            const clickable = index <= reached && index !== step;
            return (
              <li key={s.key}>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => go(index)}
                  aria-current={active ? "step" : undefined}
                  className="group/step flex w-full flex-col gap-2.5 text-left outline-none enabled:cursor-pointer"
                >
                  <span className="h-1 w-full overflow-hidden rounded-full bg-ink/8">
                    <span
                      className={`block h-full rounded-full bg-ink transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${done || active ? "w-full" : "w-0"} ${active ? "opacity-100" : "opacity-60"}`}
                    />
                  </span>
                  <span
                    className={`flex items-center gap-1.5 text-[13px] transition-colors max-sm:text-[12px] ${active ? "text-ink" : "text-muted-foreground"} group-enabled/step:group-hover/step:text-ink group-focus-visible/step:underline`}
                  >
                    {done && <HugeiconsIcon icon={Tick02Icon} size={13} strokeWidth={2.2} aria-hidden />}
                    <span className="max-sm:hidden">{index + 1}.</span> {s.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="mb-[clamp(28px,3.3vw,44px)]">
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] tracking-[-0.02em] outline-none"
        >
          {current.title}
        </h2>
        <p className="mt-3 text-[clamp(16px,1.3vw,18px)] leading-normal text-muted-foreground">{current.intro}</p>
      </div>

      <Step active={step === 0}>
        <div role="radiogroup" aria-label="Type of project" className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          {types.map((type) => {
            const details = TYPE_DETAILS[type.value];
            return (
              <label
                key={type.value}
                className={`group/tile relative flex cursor-pointer flex-col gap-5 rounded-[20px] bg-tile p-5 shadow-[inset_0_0_0_1px_var(--hair)] transition-[box-shadow,background-color,color,translate] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] select-none hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--ink)] has-checked:bg-ink has-checked:text-ground has-checked:shadow-none has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:hover:translate-y-0 ${type.value === "OTHER" ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-4" : ""}`}
              >
                <input
                  type="radio"
                  name="type"
                  value={type.value}
                  onChange={() => {
                    clearError("type");
                    setTimeout(() => go(1), 220);
                  }}
                  className="absolute inset-0 cursor-pointer appearance-none rounded-[20px] outline-none"
                />
                {details && (
                  <HugeiconsIcon
                    icon={details.icon}
                    size={26}
                    strokeWidth={1.5}
                    aria-hidden
                    className="text-muted-foreground transition-colors group-has-checked/tile:text-ground"
                  />
                )}
                <span>
                  <span className="block text-[18px] font-medium">{type.label}</span>
                  {details && (
                    <span className="mt-1 block text-[15px] leading-snug text-muted-foreground transition-colors group-has-checked/tile:text-ground/70">
                      {details.description}
                    </span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
        <Message message={errors.type} />
      </Step>

      <Step active={step === 1}>
        <div className="flex flex-col gap-6">
          <Field label="Working title" name="projectName" error={errors.projectName}>
            <input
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
            <textarea
              id="summary"
              name="summary"
              required
              maxLength={5000}
              aria-invalid={Boolean(errors.summary)}
              className={`${textareaClass} min-h-44`}
            />
          </Field>
          <Field label="Goals" name="goals" optional error={errors.goals} hint="One per line: what should be true when it’s done?">
            <textarea
              id="goals"
              name="goals"
              maxLength={5000}
              aria-invalid={Boolean(errors.goals)}
              className={`${textareaClass} min-h-28`}
            />
          </Field>
        </div>
      </Step>

      <Step active={step === 2}>
        <div className="flex flex-col gap-10">
          <div role="radiogroup" aria-labelledby="budget-label" className="flex flex-col gap-3">
            <span id="budget-label" className={labelClass}>
              Budget
            </span>
            <div className="flex flex-wrap gap-2">
              {[{ value: "", label: "Not sure yet" }, ...budgets.map((b) => ({ value: b, label: b }))].map((option) => (
                <label
                  key={option.value}
                  className="relative inline-flex h-12 cursor-pointer items-center rounded-full bg-tile px-5.5 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] transition-[background-color,color,box-shadow,scale] duration-200 ease-out select-none hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-97 has-checked:bg-ink has-checked:text-ground has-checked:shadow-none has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:active:scale-100"
                >
                  <input
                    type="radio"
                    name="budget"
                    value={option.value}
                    defaultChecked={option.value === ""}
                    className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none"
                  />
                  {option.label}
                </label>
              ))}
            </div>
            <Message message={errors.budget} />
          </div>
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
              <input id="name" name="name" required autoComplete="name" aria-invalid={Boolean(errors.name)} className={inputClass} />
            </Field>
            <Field label="Email" name="email" error={errors.email}>
              <input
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
                <input id="company" name="company" autoComplete="organization" aria-invalid={Boolean(errors.company)} className={inputClass} />
              </Field>
            </div>
          </div>

          <dl className="flex flex-col rounded-[20px] bg-tile px-5 shadow-[inset_0_0_0_1px_var(--hair)]">
            {[
              { label: "Project", value: [typeLabel, recap.projectName].filter(Boolean).join(" · "), step: 0 },
              { label: "Budget", value: recap.budget || "Not sure yet", step: 2 },
              { label: "Launch", value: deadline ?? "No date yet", step: 2 },
            ].map((row) => (
              <div key={row.label} className="flex items-baseline gap-4 border-b border-hair py-4 last:border-b-0">
                <dt className="w-20 shrink-0 text-[14px] text-muted-foreground">{row.label}</dt>
                <dd className="min-w-0 flex-1 truncate text-[15px]">{row.value}</dd>
                <button
                  type="button"
                  onClick={() => go(row.step)}
                  className="shrink-0 cursor-pointer text-[14px] text-muted-foreground underline-offset-4 outline-none hover:text-ink hover:underline focus-visible:underline"
                >
                  Edit
                </button>
              </div>
            ))}
          </dl>
        </div>
      </Step>

      <input name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden />

      {state.status === "error" && state.message && (
        <p role="alert" className="mt-8 text-[15px] text-danger">
          {state.message}
        </p>
      )}

      <div className="mt-[clamp(36px,4.2vw,56px)] flex items-center justify-between gap-4 border-t border-hair pt-6">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => go(step - 1)}
            className={`${buttonClass} px-5 text-ink hover:bg-ink/7`}
          >
            <HugeiconsIcon icon={ArrowLeft02Icon} size={18} strokeWidth={1.8} aria-hidden />
            Back
          </button>
        ) : (
          <span className="text-[14px] text-muted-foreground">Takes about two minutes.</span>
        )}
        <button
          type="submit"
          disabled={pending}
          className={`group/next ${buttonClass} h-14 px-7.5 text-[16px] bg-ink text-ground hover:bg-ink/88`}
        >
          {step === STEPS.length - 1 ? (pending ? "Sending…" : "Send brief") : step === 2 ? "Continue" : "Next"}
          {!pending && (
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              size={20}
              strokeWidth={1.8}
              aria-hidden
              className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/next:translate-x-1 motion-reduce:transition-none"
            />
          )}
        </button>
      </div>
    </form>
  );
}

function Step({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <div hidden={!active} className={active ? "animate-in fade-in-0 slide-in-from-bottom-2 duration-500" : undefined}>
      {children}
    </div>
  );
}

function Message({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-3 text-[14px] text-danger">
      {message}
    </p>
  );
}

function Field({
  label,
  name,
  optional,
  error,
  hint,
  children,
}: {
  label: string;
  name: BriefField;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className={labelClass}>
        {label}
        {optional && <span className="text-muted-foreground/60"> · optional</span>}
      </label>
      {children}
      {error ? (
        <p role="alert" className="text-[14px] text-danger">
          {error}
        </p>
      ) : (
        hint && <p className="text-[14px] text-muted-foreground/80">{hint}</p>
      )}
    </div>
  );
}
