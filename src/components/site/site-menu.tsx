"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { MENU_CONTENT, MENU_ITEM, MENU_SEPARATOR, MenuPreferences } from "@/components/menu-items";
import { NAV_ITEM, NAV_ITEM_ACTIVE } from "@/components/site/header-styles";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { authClient } from "@/lib/auth-client";
import { NAV_LINKS } from "@/lib/nav";
import { cn } from "cn";

export function SiteMenu({ portalName }: { portalName?: string }) {
  const router = useRouter();
  const starting = usePathname() === "/start";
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
        Menu
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          size={14}
          strokeWidth={2}
          className="-mr-0.5 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[state=open]/nav:rotate-180"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className={cn(MENU_CONTENT, "lg:hidden")}>
        {NAV_LINKS.map((link) => (
          <DropdownMenuItem key={link.href} asChild className={MENU_ITEM}>
            <a href={link.href}>{link.label}</a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className={MENU_SEPARATOR} />
        <DropdownMenuItem asChild className={cn(MENU_ITEM, "sm:hidden", starting && "bg-accent font-medium")}>
          <Link href="/start" aria-current={starting ? "page" : undefined}>
            Start a project
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className={MENU_ITEM}>
          <Link href="/portal">{portalName ? `${portalName}’s portal` : "Client portal"}</Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator className={MENU_SEPARATOR} />
        <MenuPreferences icons={false} />
        {portalName && (
          <>
            <DropdownMenuSeparator className={MENU_SEPARATOR} />
            <DropdownMenuItem className={MENU_ITEM} disabled={pending} onSelect={signOut}>
              Sign out
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
