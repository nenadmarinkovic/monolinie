"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Hint } from "@/components/hint";

const noSubscribe = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  const dark = mounted && resolvedTheme === "dark";
  const label = dark ? "Light theme" : "Dark theme";

  return (
    <Hint label={label}>
      <button
        type="button"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-label={label}
        className="inline-flex size-9 shrink-0 cursor-pointer touch-manipulation items-center justify-center rounded-full text-muted-foreground outline-none transition-[background-color,color,scale] duration-200 ease-out select-none [-webkit-tap-highlight-color:transparent] hover:bg-ink/7 hover:text-ink focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-[0.97] active:duration-75 motion-reduce:active:scale-100"
      >
        <svg
          viewBox="0 0 24 24"
          className={`size-5 transition-transform duration-300 ${dark ? "rotate-180" : ""}`}
          aria-hidden
        >
          <circle cx="12" cy="12" r="10" fill="#fff" />
          <path d="M12 2a10 10 0 0 0 0 20z" fill="#000" />
          <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
        </svg>
      </button>
    </Hint>
  );
}
