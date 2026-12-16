"use client";

import { startTransition, useActionState, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { type BriefField, type BriefState, submitBrief } from "@/lib/brief-actions";
import { DateField } from "@/components/start/date-field";
import { buttonClass, inputClass, labelClass, textareaClass } from "@/components/start/styles";

const initialState: BriefState = { status: "idle" };

type Props = {
  types: { value: string; label: string }[];
  budgets: readonly string[];
};

export function BriefForm({ types, budgets }: Props) {
  const [state, action, pending] = useActionState(submitBrief, initialState);
  const [edited, setEdited] = useState<{ state: BriefState; fields: string[] }>({ state, fields: [] });
  if (edited.state !== state) setEdited({ state, fields: [] });
  const errors: Partial<Record<BriefField, string>> =
    state.status === "error"
      ? Object.fromEntries(Object.entries(state.errors).filter(([field]) => !edited.fields.includes(field)))
      : {};

  function markEdited(field: string) {
    if (state.status === "error" && field in state.errors && !edited.fields.includes(field)) {
      setEdited({ state, fields: [...edited.fields, field] });
    }
  }

  function onChange(e: React.FormEvent<HTMLFormElement>) {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) markEdited(e.target.name);
  }

  if (state.status === "sent") {
    return (
      <div role="status" className="flex flex-col gap-6 rounded-[28px] bg-tile p-[clamp(28px,3.3vw,48px)] shadow-[inset_0_0_0_1px_var(--hair)]">
        <span className="flex size-14 items-center justify-center rounded-full bg-ink text-ground">
          <HugeiconsIcon icon={Mail01Icon} size={24} strokeWidth={1.6} aria-hidden />
        </span>
        <h3 className="font-serif text-[clamp(28px,2.8vw,40px)] leading-[1.15] tracking-[-0.02em]">Check your inbox</h3>
        <p className="max-w-120 text-[17px] leading-normal text-muted-foreground">
          We sent a link to <span className="text-ink">{state.email}</span>. Open it to confirm your email and your project
          opens in the client portal. The link works for 7 days.
        </p>
      </div>
    );
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={onSubmit} onChange={onChange} noValidate className="flex flex-col gap-[clamp(48px,5vw,72px)]">
      <Section title="About you">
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
        <Field label="Company" name="company" optional error={errors.company} wide>
          <input id="company" name="company" autoComplete="organization" aria-invalid={Boolean(errors.company)} className={inputClass} />
        </Field>
      </Section>

      <Section title="What you need">
        <Choices
          name="type"
          label="Type of project"
          required
          options={types}
          error={errors.type}
        />
        <Field label="Working title" name="projectName" error={errors.projectName} wide>
          <input
            id="projectName"
            name="projectName"
            required
            placeholder="e.g. New website for the bakery"
            aria-invalid={Boolean(errors.projectName)}
            className={inputClass}
          />
        </Field>
        <Field label="Tell us about it" name="summary" error={errors.summary} wide>
          <textarea
            id="summary"
            name="summary"
            required
            placeholder="What are you building, who is it for, and what’s there today?"
            aria-invalid={Boolean(errors.summary)}
            className={textareaClass}
          />
        </Field>
        <Field label="Goals" name="goals" optional error={errors.goals} wide>
          <textarea
            id="goals"
            name="goals"
            placeholder="One per line: what should be true when it’s done?"
            aria-invalid={Boolean(errors.goals)}
            className={`${textareaClass} min-h-28`}
          />
        </Field>
      </Section>

      <Section title="Scope">
        <Choices
          name="budget"
          label="Budget"
          optional
          defaultValue=""
          options={[{ value: "", label: "Not sure yet" }, ...budgets.map((budget) => ({ value: budget, label: budget }))]}
          error={errors.budget}
        />
        <Field label="Ideal launch date" name="deadline" optional error={errors.deadline}>
          <DateField id="deadline" name="deadline" invalid={Boolean(errors.deadline)} onChange={() => markEdited("deadline")} />
        </Field>
      </Section>

      <input name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden />

      <div className="flex flex-col items-start gap-5">
        {state.status === "error" && (
          <p role="alert" className="text-[15px] text-danger">
            {state.message ?? "Some fields need another look."}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="submit"
            disabled={pending}
            className={`group/send ${buttonClass} h-14 px-7.5 text-[16px] bg-ink text-ground hover:bg-ink/88`}
          >
            {pending ? "Sending…" : "Send brief"}
            {!pending && (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={20}
                strokeWidth={1.8}
                aria-hidden
                className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/send:translate-x-1 motion-reduce:transition-none"
              />
            )}
          </button>
          <p className="max-w-80 text-[14px] leading-normal text-muted-foreground">
            No account needed yet. We’ll email you a link to confirm.
          </p>
        </div>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="grid grid-cols-2 gap-x-5 gap-y-6 max-sm:grid-cols-1">
      <legend className="mb-8 w-full font-serif text-[clamp(24px,2.2vw,30px)] leading-none tracking-[-0.015em]">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Field({
  label,
  name,
  optional,
  error,
  wide,
  children,
}: {
  label: string;
  name: BriefField;
  optional?: boolean;
  error?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex flex-col gap-2 ${wide ? "col-span-full" : ""}`}>
      <label htmlFor={name} className={labelClass}>
        {label}
        {optional && <Optional />}
      </label>
      {children}
      {error && <p className="text-[14px] text-danger">{error}</p>}
    </div>
  );
}

function Choices({
  name,
  label,
  options,
  optional,
  required,
  defaultValue,
  error,
}: {
  name: BriefField;
  label: string;
  options: { value: string; label: string }[];
  optional?: boolean;
  required?: boolean;
  defaultValue?: string;
  error?: string;
}) {
  return (
    <div role="radiogroup" aria-labelledby={`${name}-label`} aria-invalid={Boolean(error)} className="col-span-full flex flex-col gap-3">
      <span id={`${name}-label`} className={labelClass}>
        {label}
        {optional && <Optional />}
      </span>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`relative inline-flex h-11 cursor-pointer items-center rounded-full bg-tile px-5 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] transition-[background-color,color,box-shadow,scale] duration-200 ease-out select-none hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-97 has-checked:bg-ink has-checked:text-ground has-checked:shadow-none has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:active:scale-100 ${error ? "shadow-[inset_0_0_0_1px_var(--danger)]" : ""}`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              required={required}
              defaultChecked={defaultValue === option.value}
              className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none"
            />
            {option.label}
          </label>
        ))}
      </div>
      {error && <p className="text-[14px] text-danger">{error}</p>}
    </div>
  );
}

function Optional() {
  return <span className="text-muted-foreground/60"> · optional</span>;
}
