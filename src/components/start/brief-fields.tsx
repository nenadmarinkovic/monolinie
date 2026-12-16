"use client";

import { useState } from "react";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import {
  AiMagicIcon,
  BrowserIcon,
  DashboardBrowsingIcon,
  MoreHorizontalCircle01Icon,
  ShoppingBag02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { labelClass, textareaClass } from "@/components/start/styles";

export const TYPE_DETAILS: Record<string, { icon: IconSvgElement; description: string }> = {
  WEBSITE: { icon: BrowserIcon, description: "People visit to learn about you and get in touch. Company sites and portfolios, with a contact form or booking calendar." },
  SHOP: { icon: ShoppingBag02Icon, description: "A full website with a shop built in. People browse and buy products, services, downloads or vouchers." },
  PLATFORM: { icon: DashboardBrowsingIcon, description: "Software your customers or your team log in to. Courses, client portals, dashboards, internal tools." },
  AUTOMATION: { icon: AiMagicIcon, description: "Integrate AI into how your business works. Forms into PDFs, connected tools, less manual work." },
  OTHER: { icon: MoreHorizontalCircle01Icon, description: "Something else, or you’re not sure yet. Tell us in a few words." },
};

export function TypeTiles({
  types,
  defaultValue,
  defaultOther,
  errors,
  onSelect,
  onClearError,
}: {
  types: { value: string; label: string }[];
  defaultValue?: string;
  defaultOther?: string | null;
  errors: { type?: string; typeOther?: string };
  onSelect?: (value: string) => void;
  onClearError?: (field: "type" | "typeOther") => void;
}) {
  const [selected, setSelected] = useState<string | null>(defaultValue ?? null);

  return (
    <>
      <div role="radiogroup" aria-label="Type of project" className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
        {types.map((type) => {
          const details = TYPE_DETAILS[type.value];
          const other = type.value === "OTHER";
          return (
            <label
              key={type.value}
              className={`group/tile relative flex cursor-pointer flex-col gap-5 rounded-[20px] bg-tile p-5 shadow-[inset_0_0_0_1px_var(--hair)] transition-[box-shadow,background-color,color,translate] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] select-none hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--ink)] has-checked:bg-ink/4 has-checked:shadow-[inset_0_0_0_1.5px_var(--ink)] has-checked:hover:translate-y-0 has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:hover:translate-y-0 ${other ? "sm:col-span-2 sm:flex-row sm:items-center sm:gap-4" : ""}`}
            >
              <input
                type="radio"
                name="type"
                value={type.value}
                defaultChecked={defaultValue === type.value}
                onChange={() => {
                  onClearError?.("type");
                  setSelected(type.value);
                  onSelect?.(type.value);
                }}
                onClick={(e) => {
                  if (!other || selected !== "OTHER") return;
                  e.currentTarget.checked = false;
                  setSelected(null);
                  onClearError?.("typeOther");
                }}
                className="absolute inset-0 cursor-pointer appearance-none rounded-[20px] outline-none"
              />
              <span
                aria-hidden
                className={`pointer-events-none absolute top-4 right-4 flex size-6 items-center justify-center rounded-full text-ground shadow-[inset_0_0_0_1.5px_var(--hair)] transition-[background-color,box-shadow] duration-200 group-hover/tile:shadow-[inset_0_0_0_1.5px_var(--ink)] group-has-checked/tile:bg-ink group-has-checked/tile:shadow-none ${other ? "sm:top-1/2 sm:-translate-y-1/2" : ""}`}
              >
                <HugeiconsIcon
                  icon={Tick02Icon}
                  size={14}
                  strokeWidth={2.4}
                  className="scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] group-has-checked/tile:scale-100 group-has-checked/tile:opacity-100"
                />
              </span>
              {details && (
                <HugeiconsIcon
                  icon={details.icon}
                  size={26}
                  strokeWidth={1.5}
                  aria-hidden
                  className="text-muted-foreground transition-colors group-has-checked/tile:text-ink"
                />
              )}
              <span>
                <span className="block text-[18px] font-medium">{type.label}</span>
                {details && <span className="mt-1 block pr-6 text-[15px] leading-snug text-muted-foreground">{details.description}</span>}
              </span>
            </label>
          );
        })}
      </div>
      <Message message={errors.type} />
      {selected === "OTHER" && (
        <div className="mt-6 animate-in fade-in-0 slide-in-from-top-1 duration-300">
          <Field
            label="What do you have in mind?"
            name="typeOther"
            error={errors.typeOther}
            hint="A few words are enough, e.g. a newsletter tool or a kiosk app."
          >
            <textarea
              id="typeOther"
              name="typeOther"
              defaultValue={defaultOther ?? undefined}
              autoFocus={defaultValue !== "OTHER"}
              maxLength={120}
              aria-invalid={Boolean(errors.typeOther)}
              className={`${textareaClass} min-h-24`}
            />
          </Field>
        </div>
      )}
    </>
  );
}

export function BudgetPills({ budgets, defaultValue, error }: { budgets: readonly string[]; defaultValue?: string | null; error?: string }) {
  const initial = defaultValue && budgets.includes(defaultValue) ? defaultValue : "";
  return (
    <div role="radiogroup" aria-labelledby="budget-label" className="flex flex-col gap-3">
      <span id="budget-label" className={labelClass}>
        Budget
      </span>
      <div className="flex flex-wrap gap-2">
        {[{ value: "", label: "Not sure yet" }, ...budgets.map((b) => ({ value: b, label: b }))].map((option) => (
          <label
            key={option.value}
            className="relative inline-flex h-12 cursor-pointer items-center rounded-full bg-tile px-5.5 text-[15px] text-ink shadow-[inset_0_0_0_1px_var(--hair)] transition-[background-color,color,box-shadow,scale] duration-200 ease-out select-none hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-97 has-checked:bg-ink/6 has-checked:font-medium has-checked:shadow-[inset_0_0_0_1.5px_var(--ink)] has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:active:scale-100"
          >
            <input
              type="radio"
              name="budget"
              value={option.value}
              defaultChecked={option.value === initial}
              className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none"
            />
            {option.label}
          </label>
        ))}
      </div>
      <Message message={error} />
    </div>
  );
}

export function Message({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-3 text-[14px] text-danger">
      {message}
    </p>
  );
}

export function Field({
  label,
  name,
  optional,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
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

export function StepNav({
  steps,
  step,
  reached,
  onGo,
}: {
  steps: readonly { key: string; label: string }[];
  step: number;
  reached: number;
  onGo: (index: number) => void;
}) {
  return (
    <nav aria-label="Steps" className="mb-[clamp(40px,5vw,64px)]">
      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((s, index) => {
          const done = index < step;
          const active = index === step;
          const clickable = index <= reached && index !== step;
          return (
            <li key={s.key}>
              <button
                type="button"
                disabled={!clickable}
                onClick={() => onGo(index)}
                aria-current={active ? "step" : undefined}
                className="group/step flex w-full flex-col gap-2.5 text-left outline-none enabled:cursor-pointer"
              >
                <span className="h-0.5 w-full overflow-hidden rounded-full bg-ink/10">
                  <span
                    className={`block h-full rounded-full bg-ink transition-[width] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${done || active ? "w-full" : "w-0"}`}
                  />
                </span>
                <span
                  className={`flex items-center gap-2 text-[13px] transition-colors max-sm:text-[12px] ${done || active ? "text-ink" : "text-muted-foreground"} ${active ? "font-medium" : ""} group-enabled/step:group-hover/step:text-ink group-focus-visible/step:underline`}
                >
                  <span className="flex w-4 shrink-0 justify-start tabular-nums text-muted-foreground max-sm:hidden">
                    {done ? (
                      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.2} aria-hidden className="text-ink" />
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="truncate">{s.label}</span>
                  {done && <span className="sr-only">(done)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function StepHeading({ ref, title, intro }: { ref?: React.Ref<HTMLHeadingElement>; title: string; intro: string }) {
  return (
    <div className="mb-[clamp(28px,3.3vw,44px)]">
      <h2 ref={ref} tabIndex={-1} className="font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] tracking-[-0.02em] outline-none">
        {title}
      </h2>
      <p className="mt-3 text-[clamp(16px,1.3vw,18px)] leading-normal text-muted-foreground">{intro}</p>
    </div>
  );
}

export function Step({ active, children }: { active: boolean; children: React.ReactNode }) {
  return (
    <div hidden={!active} className={active ? "animate-in fade-in-0 slide-in-from-bottom-2 duration-500" : undefined}>
      {children}
    </div>
  );
}
