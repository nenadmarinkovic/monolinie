"use client";

import { useState } from "react";
import { deAT } from "react-day-picker/locale/de-AT";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { inputClass } from "@/components/start/styles";
import { DATE_LOCALE } from "@/lib/i18n";
import { DATE_FIELD } from "@/text/start";
import { cn } from "cn";

function toValue(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function DateField({
  id,
  name,
  invalid,
  placeholder: custom,
  defaultValue,
  past = false,
  label,
  className,
  onChange,
}: {
  id: string;
  name: string;
  invalid?: boolean;
  placeholder?: string;
  defaultValue?: string | null;
  past?: boolean;
  label?: string;
  className?: string;
  onChange?: (value: string) => void;
}) {
  const lang = useLang();
  const t = DATE_FIELD[lang];
  const display = new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: "numeric", month: "long", year: "numeric" });
  const placeholder = custom ?? t.pick;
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
    onChange?.(next ? toValue(next) : "");
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      <input type="hidden" name={name} value={date ? toValue(date) : ""} />
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          data-invalid={invalid || undefined}
          aria-label={label && `${label}: ${date ? display.format(date) : placeholder}`}
          className={cn(
            inputClass,
            "justify-between text-left font-normal data-invalid:border-danger",
            !date && "text-muted-foreground/70",
            className,
          )}
        >
          {date ? display.format(date) : placeholder}
          <HugeiconsIcon icon={Calendar03Icon} strokeWidth={1.6} aria-hidden className="size-4.5 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={8} className="w-auto rounded-2xl p-3">
        <Calendar
          mode="single"
          selected={date}
          onSelect={select}
          defaultMonth={date ?? today}
          startMonth={past ? undefined : today}
          disabled={!past && today ? { before: today } : undefined}
          locale={lang === "de" ? deAT : undefined}
          weekStartsOn={1}
          className="[--cell-radius:var(--radius-lg)] [--cell-size:--spacing(10)]"
        />
        {date && (
          <Button type="button" variant="ghost" size="sm" onClick={() => select(undefined)} className="self-start text-muted-foreground hover:text-ink">
            {t.clear}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
