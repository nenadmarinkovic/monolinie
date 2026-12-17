"use client";

import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { Globe02Icon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import { useText } from "@/components/lang-provider";
import { useLanguage } from "@/components/language-switcher";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { COMMON } from "@/text/common";

export const MENU_CONTENT = "w-68 rounded-[20px] p-2";

export const MENU_ITEM = "h-11 gap-3 rounded-[13px] border-y border-transparent bg-clip-padding px-3 text-[15px] transition-colors duration-150 **:transition-colors **:duration-150 focus:bg-ink/7 active:bg-ink/12";

export const MENU_SEPARATOR = "mx-3 my-2";

export function MenuPreferences({ icons = true }: { icons?: boolean }) {
  const t = useText(COMMON);
  const { name, toggle } = useLanguage();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  return (
    <>
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={(event) => {
          event.preventDefault();
          toggle();
        }}
      >
        {icons && <HugeiconsIcon icon={Globe02Icon} size={18} strokeWidth={1.8} className="text-muted-foreground" />}
        {t.language}
        <span className="ml-auto text-muted-foreground">{name}</span>
      </DropdownMenuItem>
      <DropdownMenuItem
        className={MENU_ITEM}
        onSelect={(event) => {
          event.preventDefault();
          setTheme(dark ? "light" : "dark");
        }}
      >
        {icons && <HugeiconsIcon icon={dark ? Moon02Icon : Sun03Icon} size={18} strokeWidth={1.8} className="text-muted-foreground" />}
        {t.theme}
        <span className="ml-auto text-muted-foreground">{dark ? t.dark : t.light}</span>
      </DropdownMenuItem>
    </>
  );
}
