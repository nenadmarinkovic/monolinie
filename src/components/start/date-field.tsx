"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { inputClass } from "@/components/start/styles";

const display = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

function toValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DateField({
  id,
  name,
  invalid,
  placeholder = "Pick a date",
  defaultValue,
  onChange,
}: {
  id: string;
  name: string;
  invalid?: boolean;
  placeholder?: string;
  defaultValue?: string | null;
  onChange?: () => void;
}) {
  const [date, setDate] = useState<Date | undefined>(() => {
    if (!defaultValue) return undefined;
    const [y, m, d] = defaultValue.split("-").map(Number);
    return new Date(y, m - 1, d);
  });
  const [open, setOpen] = useState(false);
  const [today, setToday] = useState<Date>();

  function toggle(next: boolean) {
    if (next) {
      const now = new Date();
      setToday(new Date(now.getFullYear(), now.getMonth(), now.getDate()));
    }
    setOpen(next);
  }

  function select(next: Date | undefined) {
    setDate(next);
    setOpen(false);
    onChange?.();
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <input type="hidden" name={name} value={date ? toValue(date) : ""} />
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          data-invalid={invalid || undefined}
          className={`${inputClass} flex cursor-pointer items-center justify-between text-left data-invalid:shadow-[inset_0_0_0_1px_var(--danger)] ${date ? "" : "text-muted-foreground/70"}`}
        >
          {date ? display.format(date) : placeholder}
          <HugeiconsIcon icon={Calendar03Icon} size={18} strokeWidth={1.6} aria-hidden className="text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="w-auto rounded-2xl p-3">
        <Calendar
          mode="single"
          selected={date}
          onSelect={select}
          defaultMonth={date ?? today}
          startMonth={today}
          disabled={today && { before: today }}
          weekStartsOn={1}
          className="[--cell-radius:var(--radius-lg)] [--cell-size:--spacing(10)]"
        />
        {date && (
          <button
            type="button"
            onClick={() => select(undefined)}
            className="self-start rounded-full px-3 py-1.5 text-[14px] text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
          >
            Clear date
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
