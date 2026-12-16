"use client";

import { useState } from "react";
import { Hint } from "@/components/hint";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "de", label: "Deutsch" },
];

export function LanguageSwitcher() {
  const [index, setIndex] = useState(0);
  const current = LANGUAGES[index];
  const next = LANGUAGES[(index + 1) % LANGUAGES.length];

  return (
    <Hint label={`Switch to ${next.label}`}>
      <button
        type="button"
        onClick={() => setIndex((index + 1) % LANGUAGES.length)}
        aria-label={`Switch to ${next.label}`}
        className="inline-flex h-9 min-w-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full px-2.5 text-[13px] font-medium tracking-[0.04em] text-muted-foreground uppercase outline-none transition-[background-color,color,scale] duration-200 ease-out select-none [-webkit-tap-highlight-color:transparent] hover:bg-ink/7 hover:text-ink focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-[0.97] active:duration-75 motion-reduce:active:scale-100"
      >
        {current.code}
      </button>
    </Hint>
  );
}
