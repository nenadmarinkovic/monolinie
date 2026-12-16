"use client";

import { useSyncExternalStore } from "react";
import { Hint } from "@/components/hint";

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
      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${next.label}`}
        className="inline-flex h-9 min-w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full px-3 pt-px text-[14px] leading-none font-medium tracking-[0.04em] text-ink uppercase outline-none transition-[background-color,color,scale] duration-200 ease-out select-none [-webkit-tap-highlight-color:transparent] hover:bg-ink/7 hover:text-ink focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-97 active:duration-75 motion-reduce:active:scale-100"
      >
        {current.code}
      </button>
    </Hint>
  );
}
