"use client";

import { usePathname } from "next/navigation";
import { useText } from "@/components/lang-provider";
import { SETTINGS_NAV } from "@/lib/settings-nav";
import { SETTINGS } from "@/text/settings";

export function SettingsTitle() {
  const pathname = usePathname();
  const t = useText(SETTINGS);
  const current = SETTINGS_NAV.find((item) => item.href === pathname);
  return current ? t.nav[current.key] : t.title;
}
