"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { ProjectField } from "@/lib/brief-validation";
import { createProject, type NewProjectState } from "@/lib/project-actions";

const initialState: NewProjectState = { status: "idle" };

const textarea =
  "min-h-32 w-full min-w-0 resize-y rounded-[10px] border border-border bg-card px-3.5 py-2.5 text-base leading-normal text-foreground transition-[border-color,box-shadow] duration-200 ease-out outline-none placeholder:text-muted-foreground/60 hover:border-input focus-visible:border-foreground/45 focus-visible:ring-4 focus-visible:ring-foreground/8 aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/12 md:text-sm motion-reduce:transition-none";

function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export function NewProjectForm({ types, budgets }: { types: { value: string; label: string }[]; budgets: readonly string[] }) {
  const [state, action, pending] = useActionState(createProject, initialState);
  const [edited, setEdited] = useState<{ state: NewProjectState; fields: string[] }>({ state, fields: [] });
  if (edited.state !== state) setEdited({ state, fields: [] });
  const errors: Partial<Record<ProjectField, string>> =
    state.status === "error"
      ? Object.fromEntries(Object.entries(state.errors).filter(([field]) => !edited.fields.includes(field)))
      : {};

  function onChange(e: React.FormEvent<HTMLFormElement>) {
    const target = e.target as HTMLInputElement;
    if (state.status === "error" && target.name in state.errors && !edited.fields.includes(target.name)) {
      setEdited({ state, fields: [...edited.fields, target.name] });
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form onSubmit={onSubmit} onChange={onChange} noValidate className="max-w-2xl">
      <FieldGroup className="gap-10">
        <FieldSet>
          <FieldLegend>What you need</FieldLegend>
          <FieldGroup>
            <Field data-invalid={Boolean(errors.type)}>
              <FieldLabel htmlFor="type">Type of project</FieldLabel>
              <NativeSelect id="type" name="type" defaultValue="" required aria-invalid={Boolean(errors.type)}>
                <option value="" disabled>
                  Choose one
                </option>
                {types.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </NativeSelect>
              {errors.type && <FieldError>{errors.type}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.projectName)}>
              <FieldLabel htmlFor="projectName">Working title</FieldLabel>
              <Input
                id="projectName"
                name="projectName"
                required
                maxLength={120}
                placeholder="e.g. Online shop for the spring collection"
                aria-invalid={Boolean(errors.projectName)}
              />
              {errors.projectName && <FieldError>{errors.projectName}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.summary)}>
              <FieldLabel htmlFor="summary">Tell us about it</FieldLabel>
              <textarea
                id="summary"
                name="summary"
                required
                placeholder="What are you building, who is it for, and what’s there today?"
                aria-invalid={Boolean(errors.summary)}
                className={textarea}
              />
              {errors.summary ? (
                <FieldError>{errors.summary}</FieldError>
              ) : (
                <FieldDescription>Rough ideas are welcome. We’ll ask about anything that’s unclear.</FieldDescription>
              )}
            </Field>
            <Field data-invalid={Boolean(errors.goals)}>
              <FieldLabel htmlFor="goals">
                Goals <span className="font-normal text-muted-foreground">· optional</span>
              </FieldLabel>
              <textarea
                id="goals"
                name="goals"
                placeholder="One per line: what should be true when it’s done?"
                aria-invalid={Boolean(errors.goals)}
                className={`${textarea} min-h-24`}
              />
              {errors.goals && <FieldError>{errors.goals}</FieldError>}
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>Scope</FieldLegend>
          <FieldGroup className="grid gap-6 sm:grid-cols-2">
            <Field data-invalid={Boolean(errors.budget)}>
              <FieldLabel htmlFor="budget">
                Budget <span className="font-normal text-muted-foreground">· optional</span>
              </FieldLabel>
              <NativeSelect id="budget" name="budget" defaultValue="" aria-invalid={Boolean(errors.budget)}>
                <option value="">Not sure yet</option>
                {budgets.map((budget) => (
                  <option key={budget} value={budget}>
                    {budget}
                  </option>
                ))}
              </NativeSelect>
              {errors.budget && <FieldError>{errors.budget}</FieldError>}
            </Field>
            <Field data-invalid={Boolean(errors.deadline)}>
              <FieldLabel htmlFor="deadline">
                Ideal launch date <span className="font-normal text-muted-foreground">· optional</span>
              </FieldLabel>
              <Input id="deadline" name="deadline" type="date" min={today()} aria-invalid={Boolean(errors.deadline)} />
              {errors.deadline && <FieldError>{errors.deadline}</FieldError>}
            </Field>
          </FieldGroup>
        </FieldSet>

        <div className="flex flex-col items-start gap-4">
          {state.status === "error" && (
            <p role="alert" className="text-sm text-destructive">
              {state.message ?? "Some fields need another look."}
            </p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={pending}>
              {pending ? "Sending…" : "Send brief"}
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/portal/projects">Cancel</Link>
            </Button>
          </div>
        </div>
      </FieldGroup>
    </form>
  );
}
