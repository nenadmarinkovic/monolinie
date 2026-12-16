"use client";

import { startTransition, useActionState, useState } from "react";
import Link from "next/link";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  ArrowRight02Icon,
  BrowserIcon,
  Calendar03Icon,
  Cancel01Icon,
  DashboardBrowsingIcon,
  Layers01Icon,
  MoreHorizontalCircle01Icon,
  PenTool03Icon,
  SmartPhone01Icon,
  Tick02Icon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { ProjectField } from "@/lib/brief-validation";
import { createProject, type ProjectFormState, updateProject } from "@/lib/project-actions";
import { cn } from "cn";

const initialState: ProjectFormState = { status: "idle" };

export type ProjectValues = {
  id: string;
  name: string;
  type: string;
  summary: string;
  goals: string | null;
  budget: string | null;
  deadline: string | null;
};

const TYPE_DETAILS: Record<string, { icon: IconSvgElement; hint: string }> = {
  WEBSITE: { icon: BrowserIcon, hint: "Business, portfolio, shop" },
  WEB_APP: { icon: DashboardBrowsingIcon, hint: "Runs in the browser" },
  MOBILE_APP: { icon: SmartPhone01Icon, hint: "iPhone and Android" },
  DESIGN: { icon: PenTool03Icon, hint: "Interface, brand, prototype" },
  OTHER: { icon: MoreHorizontalCircle01Icon, hint: "Or not sure yet" },
};

const display = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function toDay(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromDay(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function monthsFromNow(months: number) {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth() + months, now.getDate());
}

function Chip({
  icon,
  label,
  active,
  invalid,
  clearable,
  className,
  ...props
}: {
  icon: IconSvgElement;
  label: React.ReactNode;
  active: boolean;
  invalid?: boolean;
  clearable?: boolean;
} & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center gap-2 rounded-full px-3.5 text-sm whitespace-nowrap outline-none transition-[background-color,color,box-shadow] focus-visible:ring-3 focus-visible:ring-foreground/15",
        active
          ? "bg-foreground/9 font-medium text-foreground"
          : "bg-foreground/5 text-muted-foreground hover:bg-foreground/9 hover:text-foreground",
        invalid && "text-destructive ring-1 ring-destructive/50",
        active && clearable && "pr-8",
        className,
      )}
    >
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} className="shrink-0" />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

function Clearable({ onClear, children }: { onClear?: () => void; children: React.ReactNode }) {
  return (
    <span className="relative inline-flex">
      {children}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear"
          className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-none hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/20"
        >
          <HugeiconsIcon icon={Cancel01Icon} size={11} strokeWidth={2.25} />
        </button>
      )}
    </span>
  );
}

function Option({
  selected,
  icon,
  hint,
  children,
  ...props
}: { selected?: boolean; icon?: IconSvgElement; hint?: React.ReactNode } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      {...props}
      className={cn(
        "flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm outline-none hover:bg-foreground/5 focus-visible:bg-foreground/5",
        selected && "font-medium",
      )}
    >
      {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.75} className="shrink-0 text-muted-foreground" />}
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} className={cn("shrink-0", !selected && "invisible")} />
    </button>
  );
}

function Picker({
  trigger,
  children,
  className,
}: {
  trigger: React.ReactNode;
  children: (close: () => void) => React.ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      {trigger}
      <PopoverContent align="start" className={cn("w-64 gap-0 p-1.5", className)}>
        {children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
}

export function ProjectForm({
  types,
  budgets,
  project,
}: {
  types: { value: string; label: string }[];
  budgets: readonly string[];
  project?: ProjectValues;
}) {
  const [state, action, pending] = useActionState(project ? updateProject.bind(null, project.id) : createProject, initialState);
  const [edited, setEdited] = useState<{ state: ProjectFormState; fields: string[] }>({ state, fields: [] });
  if (edited.state !== state) setEdited({ state, fields: [] });
  const errors: Partial<Record<ProjectField, string>> =
    state.status === "error"
      ? Object.fromEntries(Object.entries(state.errors).filter(([field]) => !edited.fields.includes(field)))
      : {};

  const [type, setType] = useState<string | null>(project?.type ?? null);
  const [budget, setBudget] = useState<string | null>(project?.budget && budgets.includes(project.budget) ? project.budget : null);
  const [deadline, setDeadline] = useState<string | null>(project?.deadline ?? null);
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });

  function markEdited(field: string) {
    if (state.status === "error" && field in state.errors && !edited.fields.includes(field)) {
      setEdited({ state, fields: [...edited.fields, field] });
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    startTransition(() => action(new FormData(e.currentTarget)));
  }

  const typeLabel = types.find((t) => t.value === type)?.label;
  const typeIcon = (type && TYPE_DETAILS[type]?.icon) || Layers01Icon;
  const fieldErrors = [errors.type, errors.budget, errors.deadline].filter(Boolean);

  return (
    <form
      onSubmit={onSubmit}
      onChange={(e) => {
        const target = e.nativeEvent.target;
        if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) markEdited(target.name);
      }}
      noValidate
      className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10"
    >
      <input type="hidden" name="type" value={type ?? ""} />
      <input type="hidden" name="budget" value={budget ?? ""} />
      <input type="hidden" name="deadline" value={deadline ?? ""} />

      <div className="flex flex-col gap-5 px-6 pt-7 pb-6 sm:px-8">
        <div>
          <input
            name="projectName"
            defaultValue={project?.name}
            required
            maxLength={120}
            autoFocus={!project}
            placeholder="Name your project"
            aria-label="Project name"
            aria-invalid={Boolean(errors.projectName)}
            className="w-full bg-transparent font-serif text-[clamp(24px,2.2vw,30px)] leading-tight tracking-[-0.015em] outline-none placeholder:text-muted-foreground/50"
          />
          {errors.projectName && <p className="mt-1.5 text-sm text-destructive">{errors.projectName}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Picker
            trigger={
              <PopoverTrigger asChild>
                <Chip icon={typeIcon} label={typeLabel ?? "Type of project"} active={Boolean(type)} invalid={Boolean(errors.type)} />
              </PopoverTrigger>
            }
          >
            {(close) =>
              types.map((option) => (
                <Option
                  key={option.value}
                  icon={TYPE_DETAILS[option.value]?.icon}
                  hint={TYPE_DETAILS[option.value]?.hint}
                  selected={type === option.value}
                  onClick={() => {
                    setType(option.value);
                    markEdited("type");
                    close();
                  }}
                >
                  {option.label}
                </Option>
              ))
            }
          </Picker>

          <Picker
            className="w-56"
            trigger={
              <Clearable onClear={budget ? () => setBudget(null) : undefined}>
                <PopoverTrigger asChild>
                  <Chip icon={Wallet01Icon} label={budget ?? "Budget"} active={Boolean(budget)} invalid={Boolean(errors.budget)} clearable />
                </PopoverTrigger>
              </Clearable>
            }
          >
            {(close) => (
              <>
                {budgets.map((option) => (
                  <Option
                    key={option}
                    selected={budget === option}
                    onClick={() => {
                      setBudget(option);
                      markEdited("budget");
                      close();
                    }}
                  >
                    {option}
                  </Option>
                ))}
                <Option
                  selected={budget === null}
                  onClick={() => {
                    setBudget(null);
                    close();
                  }}
                >
                  Not sure yet
                </Option>
              </>
            )}
          </Picker>

          <Picker
            className="w-auto"
            trigger={
              <Clearable onClear={deadline ? () => setDeadline(null) : undefined}>
                <PopoverTrigger asChild>
                  <Chip
                    icon={Calendar03Icon}
                    label={deadline ? `Launch ${display.format(fromDay(deadline))}` : "Launch date"}
                    active={Boolean(deadline)}
                    invalid={Boolean(errors.deadline)}
                    clearable
                  />
                </PopoverTrigger>
              </Clearable>
            }
          >
            {(close) => {
              const pick = (day: string | null) => {
                setDeadline(day);
                markEdited("deadline");
                close();
              };
              return (
                <>
                  {[
                    { label: "In a month", months: 1 },
                    { label: "In 3 months", months: 3 },
                    { label: "In 6 months", months: 6 },
                  ].map((quick) => {
                    const day = toDay(monthsFromNow(quick.months));
                    return (
                      <Option
                        key={quick.label}
                        selected={deadline === day}
                        hint={fromDay(day).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                        onClick={() => pick(day)}
                      >
                        {quick.label}
                      </Option>
                    );
                  })}
                  <Option selected={deadline === null} onClick={() => pick(null)}>
                    No date yet
                  </Option>
                  <div className="mx-1 my-1 h-px bg-border" />
                  <Calendar
                    mode="single"
                    weekStartsOn={1}
                    selected={deadline ? fromDay(deadline) : undefined}
                    defaultMonth={deadline ? fromDay(deadline) : today}
                    startMonth={today}
                    disabled={{ before: today }}
                    onSelect={(date) => date && pick(toDay(date))}
                    className="p-1"
                  />
                </>
              );
            }}
          </Picker>
        </div>
        {fieldErrors.length > 0 && <p className="-mt-2 text-sm text-destructive">{fieldErrors.join(" ")}</p>}

        <div>
          <textarea
            name="summary"
            defaultValue={project?.summary}
            required
            maxLength={5000}
            aria-label="Tell us about it"
            aria-invalid={Boolean(errors.summary)}
            placeholder="Tell us about it. Who is it for, what should it do, and what exists today?"
            className="field-sizing-content min-h-40 w-full resize-none bg-transparent text-[16px] leading-relaxed outline-none placeholder:text-muted-foreground/60"
          />
          {errors.summary && <p className="mt-1.5 text-sm text-destructive">{errors.summary}</p>}
        </div>

        <div className="border-t border-border pt-5">
          <label htmlFor="goals" className="text-[13px] font-medium text-muted-foreground">
            Goals and must-haves <span className="font-normal text-muted-foreground/70">· optional</span>
          </label>
          <textarea
            id="goals"
            name="goals"
            defaultValue={project?.goals ?? undefined}
            maxLength={5000}
            aria-invalid={Boolean(errors.goals)}
            placeholder={"One per line, e.g.\nLaunch before the spring exhibition\nCustomers can order without calling us"}
            className="mt-2 field-sizing-content min-h-24 w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-muted-foreground/60"
          />
          {errors.goals && <p className="mt-1.5 text-sm text-destructive">{errors.goals}</p>}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-border bg-muted/40 px-6 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className={cn("text-sm", state.status === "error" ? "text-destructive" : "text-muted-foreground")} aria-live="polite">
          {state.status === "error"
            ? (state.message ?? "Some details need another look.")
            : project
              ? "The studio sees your changes straight away."
              : "You can edit the brief until the scope is agreed."}
        </p>
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" asChild>
            <Link href={project ? `/portal/projects/${project.id}` : "/portal/projects"}>Cancel</Link>
          </Button>
          <Button type="submit" disabled={pending} className="group/send">
            {project ? (pending ? "Saving…" : "Save changes") : pending ? "Sending…" : "Send brief"}
            {!project && !pending && (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.8}
                data-icon="inline-end"
                className="transition-transform duration-300 group-hover/send:translate-x-0.5 motion-reduce:transition-none"
              />
            )}
          </Button>
        </div>
      </div>
    </form>
  );
}
