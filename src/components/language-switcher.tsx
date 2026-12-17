"use client";

import { useSyncExternalStore } from "react";
import { Hint } from "@/components/hint";
import { Button } from "@/components/ui/button";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
];

let selected = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function toggle() {
  selected = (selected + 1) % LANGUAGES.length;
  listeners.forEach((listener) => listener());
}

export function useLanguage() {
  const index = useSyncExternalStore(
    subscribe,
    () => selected,
    () => 0,
  );
  return { current: LANGUAGES[index], next: LANGUAGES[(index + 1) % LANGUAGES.length], toggle };
}

export function LanguageSwitcher() {
  const { current, next, toggle } = useLanguage();

  return (
    <Hint label={`Switch to ${next.label}`}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={toggle}
        aria-label={`Switch to ${next.label}`}
        className="size-9 border-0 pt-px text-[14px] leading-none tracking-[0.04em] uppercase hover:bg-ink/7 focus-visible:ring-3 focus-visible:ring-ink/25"
      >
        {current.code}
      </Button>
    </Hint>
  );
}
