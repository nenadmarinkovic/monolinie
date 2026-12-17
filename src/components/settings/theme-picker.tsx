"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { ChoiceCard } from "@/components/choice-card";
import { RadioGroup } from "@/components/ui/radio-group";

const noSubscribe = () => () => {};

const THEMES = [
  { value: "light", label: "Light", summary: "Always light", icon: Sun03Icon },
  { value: "dark", label: "Dark", summary: "Always dark", icon: Moon02Icon },
  { value: "system", label: "System", summary: "Like your device", icon: ComputerIcon },
];

export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  return (
    <div className="@container">
      <RadioGroup aria-label="Theme" value={mounted ? (theme ?? "") : ""} onValueChange={setTheme} className="gap-2 @md:grid-cols-3 @lg:gap-3">
        {THEMES.map((item) => (
          <ChoiceCard
            key={item.value}
            value={item.value}
            icon={item.icon}
            label={item.label}
            summary={item.summary}
            compact
          />
        ))}
      </RadioGroup>
    </div>
  );
}
