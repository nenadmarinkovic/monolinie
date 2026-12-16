"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "cn";

const noSubscribe = () => () => {};

const THEMES = [
  { value: "light", label: "Light", icon: Sun03Icon, preview: ["#f0f5f7", "#ffffff", "#0b1020"] },
  { value: "dark", label: "Dark", icon: Moon02Icon, preview: ["#0b1020", "#141826", "#eef0f5"] },
  { value: "system", label: "System", icon: ComputerIcon, preview: null },
];

function Preview({ colors }: { colors: string[] }) {
  const [ground, tile, ink] = colors;
  return (
    <div className="flex h-full gap-1.5 p-2" style={{ background: ground }}>
      <div className="flex w-1/4 flex-col gap-1 pt-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1 rounded-full opacity-40" style={{ background: ink }} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 rounded-md p-2" style={{ background: tile }}>
        <span className="h-1.5 w-1/2 rounded-full" style={{ background: ink }} />
        <span className="h-1 w-3/4 rounded-full opacity-40" style={{ background: ink }} />
        <span className="h-1 w-2/3 rounded-full opacity-40" style={{ background: ink }} />
      </div>
    </div>
  );
}

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  return (
    <RadioGroup
      value={mounted ? theme : undefined}
      onValueChange={setTheme}
      aria-label="Theme"
      className="grid grid-cols-3 gap-3 sm:gap-4"
    >
      {THEMES.map((item) => (
        <label key={item.value} className="group relative flex cursor-pointer flex-col gap-2.5">
          <span className="sr-only">
            <RadioGroupItem value={item.value} />
          </span>
          <span
            className={cn(
              "block aspect-[4/3] overflow-hidden rounded-lg ring-1 ring-border transition-shadow group-hover:ring-foreground/25 group-has-focus-visible:ring-3 group-has-focus-visible:ring-ring",
              mounted && theme === item.value && "ring-2 ring-foreground group-hover:ring-foreground",
            )}
          >
            {item.preview ? (
              <Preview colors={item.preview} />
            ) : (
              <span className="grid h-full grid-cols-2">
                <Preview colors={THEMES[0].preview!} />
                <Preview colors={THEMES[1].preview!} />
              </span>
            )}
          </span>
          <span className="flex items-center gap-2 text-sm">
            <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-4 text-muted-foreground" />
            {item.label}
          </span>
        </label>
      ))}
    </RadioGroup>
  );
}
