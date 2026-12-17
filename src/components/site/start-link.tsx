"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLang } from "@/components/lang-provider";
import { NAV_ITEM, NAV_ITEM_ACTIVE } from "@/components/site/header-styles";
import { sitePath } from "@/lib/i18n";
import { COMMON } from "@/text/common";

export function StartLink() {
  const lang = useLang();
  const href = sitePath(lang, "/start");
  const active = usePathname() === href;
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={`${NAV_ITEM} max-sm:hidden ${active ? NAV_ITEM_ACTIVE : ""}`}>
      {COMMON[lang].startProject}
    </Link>
  );
}
