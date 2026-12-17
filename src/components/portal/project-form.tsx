"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { BudgetPills, Field, Step, StepHeading, StepNav, TypeTiles } from "@/components/start/brief-fields";
import { DateField } from "@/components/start/date-field";
import { buttonClass, inputClass, textareaClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";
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
  const actionClass = project ? `${buttonClass} max-sm:px-4` : buttonClass;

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
            <Input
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
            <Textarea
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
            <Textarea
              id="goals"
              name="goals"
              defaultValue={project?.goals ?? undefined}
              maxLength={5000}
              aria-invalid={Boolean(errors.goals)}
              className={textareaClass}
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
                <InputGroup className="h-12 rounded-xl has-[[data-slot=input-group-control]:focus-visible]:border-ink has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:ring-0">
                  <InputGroupInput
                    id="preview"
                    name="preview"
                    defaultValue={project.preview ?? undefined}
                    maxLength={63}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="my-project"
                    aria-invalid={Boolean(errors.preview)}
                    className="h-full px-3.75 text-[16px] md:text-[16px]"
                  />
                  <InputGroupAddon align="inline-end" aria-hidden>
                    <InputGroupText>.{PREVIEW_DOMAIN}</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
              </Field>
            </div>
          )}
        </div>
      </Step>

      {state.status === "error" && state.message && (
        <FieldError className="mt-8">{state.message}</FieldError>
      )}

      <div className="mt-10 flex items-center justify-between gap-4">
        {step > 0 ? (
          <Button type="button" size="lg" variant="secondary" onClick={() => go(step - 1)} className={actionClass}>
            <HugeiconsIcon
              icon={ArrowLeft02Icon}
              strokeWidth={1.8}
              aria-hidden
              className="size-4.5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/button:-translate-x-0.5 motion-reduce:transition-none"
            />
            Back
          </Button>
        ) : (
          <Button size="lg" variant="secondary" className={actionClass} asChild>
            <Link href={project ? `/portal/projects/${project.id}` : "/portal/projects"}>Cancel</Link>
          </Button>
        )}
        <div className="flex items-center gap-2">
          {project && step < last && (
            <Button type="button" size="lg" variant="secondary" onClick={next} className={actionClass}>
              Next
            </Button>
          )}
          <Button type="submit" size="lg" disabled={pending} className={actionClass}>
            {project ? (pending ? "Saving…" : "Save changes") : step === last ? (pending ? "Sending…" : "Send brief") : "Next"}
            {!project && !pending && (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.8}
                aria-hidden
                className="size-4.5 transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/button:translate-x-1 motion-reduce:transition-none"
              />
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
