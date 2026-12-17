"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useLang } from "@/components/lang-provider";
import { MENU_CONTENT, MENU_ITEM, MENU_SEPARATOR, MenuPreferences } from "@/components/menu-items";
import { NAV_ITEM, NAV_ITEM_ACTIVE } from "@/components/site/header-styles";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { sitePath } from "@/lib/i18n";
import { navLinks } from "@/lib/nav";
import { COMMON } from "@/text/common";
import { cn } from "cn";

export function SiteMenu({ portalName }: { portalName?: string }) {
  const router = useRouter();
  const lang = useLang();
  const t = COMMON[lang];
  const start = sitePath(lang, "/start");
  const starting = usePathname() === start;
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      await authClient.signOut();
      router.refresh();
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className={cn(NAV_ITEM, NAV_ITEM_ACTIVE, "group/nav lg:hidden")}>
        {t.menu}
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={2}
          className="-mr-0.5 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[state=open]/nav:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className={cn(MENU_CONTENT, "lg:hidden")}>
        {navLinks(lang).map((link) => (
          <DropdownMenuItem key={link.href} asChild className={MENU_ITEM}>
            <a href={link.href}>{link.label}</a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className={MENU_SEPARATOR} />
        <DropdownMenuItem asChild className={cn(MENU_ITEM, "sm:hidden", starting && "bg-accent font-medium")}>
          <Link href={start} aria-current={starting ? "page" : undefined}>
            {t.startProject}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={MENU_ITEM}>
          <Link href="/portal">{portalName ? t.portalOf(portalName) : t.clientPortal}</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className={MENU_SEPARATOR} />
        <MenuPreferences icons={false} />
        {portalName && (
          <>
            <DropdownMenuSeparator className={MENU_SEPARATOR} />
            <DropdownMenuItem className={MENU_ITEM} disabled={pending} onSelect={signOut}>
              {t.signOut}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
