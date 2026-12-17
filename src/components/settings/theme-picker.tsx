"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { ChoiceCard } from "@/components/choice-card";
import { useText } from "@/components/lang-provider";
import { RadioGroup } from "@/components/ui/radio-group";
import { SETTINGS } from "@/text/settings";

const noSubscribe = () => () => {};

const THEMES = [
  { value: "light", icon: Sun03Icon },
  { value: "dark", icon: Moon02Icon },
  { value: "system", icon: ComputerIcon },
] as const;

export function ThemePicker() {
  const t = useText(SETTINGS).theme;
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

  return (
    <div className="@container">
      <RadioGroup aria-label={t.title} value={mounted ? (theme ?? "") : ""} onValueChange={setTheme} className="gap-2 @md:grid-cols-3 @lg:gap-3">
        {THEMES.map((item) => (
          <ChoiceCard
            key={item.value}
            value={item.value}
            icon={item.icon}
            label={t[item.value].label}
            summary={t[item.value].summary}
            compact
          />
        ))}
      </RadioGroup>
    </div>
  );
}
