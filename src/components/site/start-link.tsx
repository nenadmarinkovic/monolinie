"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEM, NAV_ITEM_ACTIVE } from "@/components/site/header-styles";

export function StartLink() {
  const active = usePathname() === "/start";
  return (
    <Link href="/start" aria-current={active ? "page" : undefined} className={`${NAV_ITEM} max-sm:hidden ${active ? NAV_ITEM_ACTIVE : ""}`}>
      Start a project
    </Link>
  );
}
