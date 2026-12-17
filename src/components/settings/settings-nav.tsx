"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { useText } from "@/components/lang-provider";
import { SETTINGS_NAV } from "@/lib/settings-nav";
import { SETTINGS } from "@/text/settings";
import { cn } from "cn";

export function SettingsNav() {
  const t = useText(SETTINGS);
  const pathname = usePathname();
  return (
    <nav aria-label={t.title} className="-mx-edge overflow-x-auto px-edge lg:mx-0 lg:overflow-visible lg:px-0">
      <ul className="flex gap-1 lg:-mx-3 lg:flex-col">
        {SETTINGS_NAV.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-9 items-center gap-2.5 rounded-lg px-3 text-[15px] whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  active ? "bg-accent font-medium text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                <HugeiconsIcon icon={item.icon} strokeWidth={1.8} className="size-4 shrink-0" />
                {t.nav[item.key]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
