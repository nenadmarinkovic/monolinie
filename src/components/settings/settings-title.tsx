"use client";

import { usePathname } from "next/navigation";
import { SETTINGS_NAV } from "@/lib/settings-nav";

export function SettingsTitle() {
  const pathname = usePathname();
  return SETTINGS_NAV.find((item) => item.href === pathname)?.label ?? "Settings";
}
