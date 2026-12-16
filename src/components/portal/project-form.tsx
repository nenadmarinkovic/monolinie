"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { BudgetPills, Field, Step, StepHeading, StepNav, TypeTiles } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { buttonClass, inputClass, quietButtonClass, textareaClass } from "@/components/start/styles";
import type { ProjectField } from "@/lib/brief-validation";
import { PREVIEW_DOMAIN } from "@/lib/project-meta";
import { createProject, type ProjectFormState, updateProject } from "@/lib/project-actions";

const initialState: ProjectFormState = { status: "idle" };

const STEPS = [
  { key: "type", label: "Project", title: "What do you need?", intro: "New or a redesign, pick the closest match. If it’s a mix, pick the biggest part." },
  { key: "about", label: "Details", title: "What is it about?", intro: "Rough ideas are welcome. Open questions can be sorted out later." },
  { key: "scope", label: "Scope", title: "Budget and timing.", intro: "Both optional. A rough range helps to suggest the right scope." },
] as const;

const FIELD_STEP: Record<ProjectField, number> = {
  type: 0,
  typeOther: 0,
  projectName: 1,
  summary: 1,
  goals: 1,
  budget: 2,
  deadline: 2,
  preview: 2,
};

type Errors = Partial<Record<ProjectField, string>>;

export type ProjectValues = {
  id: string;
  name: string;
  type: string;
  typeOther: string | null;
  summary: string;
  goals: string | null;
  budget: string | null;
  deadline: string | null;
  preview: string | null;
};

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
  return errors;
}

function checkAll(form: HTMLFormElement | null) {
  return STEPS.reduce<Errors>((all, _, index) => ({ ...all, ...checkStep(index, form) }), {});
}

export function ProjectForm({
  types,
  budgets,
  project,
  admin,
}: {
  types: { value: string; label: string }[];
  budgets: readonly string[];
  project?: ProjectValues;
  admin?: boolean;
}) {
  const [state, action, pending] = useActionState(project ? updateProject.bind(null, project.id) : createProject, initialState);
  const last = STEPS.length - 1;
  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(project ? last : 0);
  const [localErrors, setLocalErrors] = useState<Errors>({});
  const [seen, setSeen] = useState(state);
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const serverErrors: Errors = state.status === "error" ? state.errors : {};
  if (seen !== state) {
    setSeen(state);
    if (state.status === "error" && Object.keys(state.errors).length) {
      setStep(Math.min(...Object.keys(state.errors).map((f) => FIELD_STEP[f as ProjectField])));
      setLocalErrors({});
    }
  }
  const errors: Errors = { ...serverErrors, ...localErrors };

  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: false });
  }, [step]);

  function go(next: number) {
    moved.current = true;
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
      delete rest[field as ProjectField];
      setLocalErrors(rest);
    }
  }

  function save(form: HTMLFormElement) {
    const found = checkAll(form);
    setLocalErrors(found);
    const fields = Object.keys(found) as ProjectField[];
    if (fields.length) {
      const first = Math.min(...fields.map((f) => FIELD_STEP[f]));
      if (first !== step) go(first);
      return;
    }
    const data = new FormData(form);
    startTransition(() => action(data));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!project && step < last) {
      next();
      return;
    }
    save(e.currentTarget);
  }

  const current = STEPS[step];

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
      <StepNav steps={STEPS} step={step} reached={reached} onGo={go} compact />
      <StepHeading ref={headingRef} title={current.title} intro={current.intro} compact />

      <Step active={step === 0}>
        <TypeTiles
          types={types}
          defaultValue={project?.type}
          defaultOther={project?.typeOther}
          errors={errors}
          onClearError={clearError}
          onSelect={(value) => {
            if (!project && value !== "OTHER") setTimeout(() => go(1), 220);
          }}
        />
      </Step>

      <Step active={step === 1}>
        <div className="flex flex-col gap-6">
          <Field label="Working title" name="projectName" error={errors.projectName}>
            <input
              id="projectName"
              name="projectName"
              defaultValue={project?.name}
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
              defaultValue={project?.summary}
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
              defaultValue={project?.goals ?? undefined}
              maxLength={5000}
              aria-invalid={Boolean(errors.goals)}
              className={`${textareaClass} min-h-28`}
            />
          </Field>
        </div>
      </Step>

      <Step active={step === 2}>
        <div className="flex flex-col gap-10">
          <BudgetPills budgets={budgets} defaultValue={project?.budget} error={errors.budget} />
          <div className="max-w-80">
            <Field label="Ideal launch date" name="deadline" optional error={errors.deadline}>
              <DateField
                id="deadline"
                name="deadline"
                defaultValue={project?.deadline}
                invalid={Boolean(errors.deadline)}
                onChange={() => clearError("deadline")}
              />
            </Field>
          </div>
          {project && admin && (
            <div className="max-w-105">
              <Field label="Preview address" name="preview" optional error={errors.preview} hint="The client sees it as a button on the project page.">
                <div className="relative">
                  <input
                    id="preview"
                    name="preview"
                    defaultValue={project.preview ?? undefined}
                    maxLength={63}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="my-project"
                    aria-invalid={Boolean(errors.preview)}
                    className={`${inputClass} pr-36`}
                  />
                  <span aria-hidden className="pointer-events-none absolute inset-y-0 right-4 flex items-center text-[15px] text-muted-foreground">
                    .{PREVIEW_DOMAIN}
                  </span>
                </div>
              </Field>
            </div>
          )}
        </div>
      </Step>

      {state.status === "error" && state.message && (
        <p role="alert" className="mt-8 text-[15px] text-danger">
          {state.message}
        </p>
      )}

      <div className="mt-10 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button type="button" onClick={() => go(step - 1)} className={quietButtonClass}>
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              size={18}
              strokeWidth={1.8}
              aria-hidden
              className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/quiet:-translate-x-0.5 motion-reduce:transition-none"
            />
            Back
          </button>
        ) : (
          <Link href={project ? `/portal/projects/${project.id}` : "/portal/projects"} className={quietButtonClass}>
            Cancel
          </Link>
        )}
        <div className="flex items-center gap-2">
          {project && step < last && (
            <button type="button" onClick={next} className={quietButtonClass}>
              Next
            </button>
          )}
          <button type="submit" disabled={pending} className={`group/next ${buttonClass} bg-ink text-ground hover:bg-ink/88`}>
            {project ? (pending ? "Saving…" : "Save changes") : step === last ? (pending ? "Sending…" : "Send brief") : "Next"}
            {!project && !pending && (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={18}
                strokeWidth={1.8}
                aria-hidden
                className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/next:translate-x-1 motion-reduce:transition-none"
              />
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
