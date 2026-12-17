"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Hint } from "@/components/hint";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { COMMON } from "@/text/common";

const noSubscribe = () => () => {};

export function ThemeToggle() {
  const t = useText(COMMON);
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  const dark = mounted && resolvedTheme === "dark";
  const label = dark ? t.lightTheme : t.darkTheme;

  return (
    <Hint label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-label={label}
        className="size-9 border-0 hover:bg-ink/7 focus-visible:ring-3 focus-visible:ring-ink/25"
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
      </Button>
    </Hint>
  );
}
