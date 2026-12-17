"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { ChoiceCard, RADIO_COVER } from "@/components/choice-card";
import { useLang, useText } from "@/components/lang-provider";
import { labelClass, textareaClass } from "@/components/start/styles";
import { Field as UiField, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { TYPE_ICONS } from "@/lib/project-types";
import { BUDGET_LABELS, TYPE_TEXT } from "@/text/labels";
import { BRIEF } from "@/text/start";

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
  const lang = useLang();
  const t = BRIEF[lang];
  const [selected, setSelected] = useState<string | null>(defaultValue ?? null);

  return (
    <div className="@container">
      <RadioGroup
        name="type"
        aria-label={t.typeLabel}
        value={selected}
        onValueChange={(value) => {
          onClearError?.("type");
          setSelected(value);
          onSelect?.(value);
        }}
        className="grid-cols-1 gap-3 @xl:grid-cols-2"
      >
        {types.map((type) => {
          const other = type.value === "OTHER";
          return (
            <ChoiceCard
              key={type.value}
              value={type.value}
              onClick={() => {
                if (!other || selected !== "OTHER") return;
                setSelected(null);
                onClearError?.("typeOther");
              }}
              icon={TYPE_ICONS[type.value]}
              label={type.label}
              summary={TYPE_TEXT[lang][type.value]?.summary}
              className={other ? "@xl:col-span-2 @xl:flex-row @xl:items-center @xl:gap-4" : undefined}
              tickClassName={other ? "@xl:top-1/2 @xl:-translate-y-1/2" : undefined}
            />
          );
        })}
      </RadioGroup>
      <Message message={errors.type} />
      {selected === "OTHER" && (
        <div className="mt-6 animate-in fade-in-0 slide-in-from-top-1 duration-300">
          <Field
            label={t.otherLabel}
            name="typeOther"
            error={errors.typeOther}
            hint={t.otherHint}
          >
            <Textarea
              id="typeOther"
              name="typeOther"
              defaultValue={defaultOther ?? undefined}
              autoFocus={defaultValue !== "OTHER"}
              maxLength={120}
              aria-invalid={Boolean(errors.typeOther)}
              className={textareaClass}
            />
          </Field>
        </div>
      )}
    </div>
  );
}

export function BudgetPills({ budgets, defaultValue, error }: { budgets: readonly string[]; defaultValue?: string | null; error?: string }) {
  const lang = useLang();
  const t = BRIEF[lang];
  const initial = defaultValue && budgets.includes(defaultValue) ? defaultValue : "";
  return (
    <div className="flex flex-col gap-3">
      <span id="budget-label" className={labelClass}>
        {t.budget}
      </span>
      <RadioGroup name="budget" aria-labelledby="budget-label" defaultValue={initial} className="flex flex-wrap gap-2">
        {[{ value: "", label: t.notSure }, ...budgets.map((b) => ({ value: b, label: BUDGET_LABELS[lang][b] ?? b }))].map((option) => (
          <Label
            key={option.value}
            className="relative inline-flex h-12 cursor-pointer items-center rounded-full bg-tile px-5.5 text-[15px] leading-normal font-normal text-ink shadow-[inset_0_0_0_1px_var(--hair)] transition-[background-color,color,box-shadow,scale] duration-200 ease-out select-none hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-97 has-data-checked:bg-ink/6 has-data-checked:font-medium has-data-checked:shadow-[inset_0_0_0_1.5px_var(--ink)] has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:active:scale-100"
          >
            <RadioGroupItem value={option.value} className={RADIO_COVER} />
            {option.label}
          </Label>
        ))}
      </RadioGroup>
      <Message message={error} />
    </div>
  );
}

export function Message({ message }: { message?: string }) {
  if (!message) return null;
  return <FieldError className="mt-3 text-[14px]">{message}</FieldError>;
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
  const t = useText(BRIEF);
  return (
    <UiField>
      <FieldLabel htmlFor={name} className={labelClass}>
        {label}
        {optional && <span className="text-muted-foreground/60">{t.optional}</span>}
      </FieldLabel>
      {children}
      {error ? (
        <FieldError className="text-[14px]">{error}</FieldError>
      ) : (
        hint && <FieldDescription className="mt-0 text-[14px] text-muted-foreground/80">{hint}</FieldDescription>
      )}
    </UiField>
  );
}

export function StepNav({
  steps,
  step,
  reached,
  onGo,
  compact,
}: {
  steps: readonly { key: string; label: string }[];
  step: number;
  reached: number;
  onGo: (index: number) => void;
  compact?: boolean;
}) {
  const t = useText(BRIEF);
  return (
    <nav aria-label={t.stepsLabel} className={compact ? "mb-8" : "mb-[clamp(40px,5vw,64px)]"}>
      <span aria-hidden className="block h-0.5 w-full overflow-hidden rounded-full bg-ink/10">
        <span
          className="block h-full rounded-full bg-ink transition-[width] duration-700 ease-(--ease-glide) motion-reduce:transition-none"
          style={{ width: `${((step + 1) / steps.length) * 100}%` }}
        />
      </span>
      <ol className="grid" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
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
                className="group/step flex w-full pt-2.5 pr-2 text-left outline-none enabled:cursor-pointer"
              >
                <span
                  className={`flex min-w-0 items-center gap-2 text-[13px] transition-colors max-sm:text-[12px] ${done || active ? "text-ink" : "text-muted-foreground"} ${active ? "font-medium" : ""} group-enabled/step:group-hover/step:text-ink group-focus-visible/step:underline`}
                >
                  <span className="flex w-4 shrink-0 justify-start tabular-nums text-muted-foreground max-sm:hidden">
                    {done ? (
                      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.2} aria-hidden className="text-ink" />
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>
                  <span className="truncate">{s.label}</span>
                  {done && <span className="sr-only">{t.stepDone}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function StepHeading({
  ref,
  title,
  intro,
  compact,
}: {
  ref?: React.Ref<HTMLHeadingElement>;
  title: string;
  intro: string;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "mb-6" : "mb-[clamp(28px,3.3vw,44px)]"}>
      <h2
        ref={ref}
        tabIndex={-1}
        className={`outline-none ${compact ? "text-[24px] leading-[1.2] tracking-[-0.015em]" : "font-serif text-[clamp(32px,3.4vw,48px)] leading-[1.15] tracking-[-0.02em]"}`}
      >
        {title}
      </h2>
      <p className={`leading-normal text-muted-foreground ${compact ? "mt-2 text-[16px]" : "mt-3 text-[clamp(16px,1.3vw,18px)]"}`}>{intro}</p>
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
