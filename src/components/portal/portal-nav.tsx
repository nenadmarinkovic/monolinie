"use client";

import { ViewTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, Logout01Icon, Settings01Icon } from "@hugeicons/core-free-icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MENU_CONTENT, MENU_ITEM, MENU_SEPARATOR, MenuPreferences } from "@/components/menu-items";
import { NAV_ITEM, NAV_ITEM_ACTIVE } from "@/components/site/header-styles";
import { Badge } from "@/components/ui/badge";
import { authClient } from "@/lib/auth-client";
import { PORTAL_NAV } from "@/lib/portal-nav";
import { cn } from "cn";

const MESSAGES = "/portal/messages";

const ORDER = [...PORTAL_NAV.map((item) => item.href), "/portal/settings"];

function isCurrent(href: string, pathname: string) {
  return href === "/portal" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
}

function direction(from: string, to: string) {
  const index = (path: string) => ORDER.findLastIndex((href) => isCurrent(href, path));
  return [index(to) < index(from) ? "nav-back" : "nav-forward"];
}

function NavPill() {
  return (
    <ViewTransition name="portal-nav-pill" share="nav-pill" default="none">
      <span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-ink/7" />
    </ViewTransition>
  );
}

type PortalUser = { name: string; email: string };

function firstName(user: PortalUser) {
  return user.name.split(" ")[0] || user.email;
}

function Unread({ count, className }: { count: number; className?: string }) {
  return (
    <Badge className={cn("min-w-5 px-1.5 tabular-nums", className)}>
      {count > 99 ? "99+" : count}
      <span className="sr-only"> new</span>
    </Badge>
  );
}

export function PortalNav({ user, unread }: { user: PortalUser; unread: number }) {
  const pathname = usePathname();
  const current = PORTAL_NAV.find((item) => isCurrent(item.href, pathname));
  const settings = isCurrent("/portal/settings", pathname);

  return (
    <>
      <div className="ml-auto flex min-w-0 lg:hidden">
        <DropdownMenu>
          <DropdownMenuTrigger className={cn(NAV_ITEM, NAV_ITEM_ACTIVE, "group/nav min-w-0")}>
            {current && <HugeiconsIcon icon={current.icon} size={16} strokeWidth={1.8} className="shrink-0 text-muted-foreground" />}
            <span className="truncate">{current?.label ?? "Menu"}</span>
            {unread > 0 && <Unread count={unread} />}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              size={14}
              strokeWidth={2}
              className="-mr-0.5 shrink-0 text-muted-foreground transition-transform duration-300 group-data-[state=open]/nav:rotate-180"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className={cn(MENU_CONTENT, "lg:hidden")}>
            {PORTAL_NAV.map((item) => {
              const active = item.href === current?.href;
              return (
                <DropdownMenuItem key={item.href} asChild className={cn(MENU_ITEM, active && "bg-accent font-medium")}>
                  <Link href={item.href} aria-current={active ? "page" : undefined}>
                    <HugeiconsIcon icon={item.icon} size={18} strokeWidth={1.8} className={active ? "text-foreground" : "text-muted-foreground"} />
                    {item.label}
                    {item.href === MESSAGES && unread > 0 && <Unread count={unread} className="ml-auto" />}
                  </Link>
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator className={MENU_SEPARATOR} />
            <DropdownMenuLabel className="flex flex-col gap-1 px-3 py-2 font-normal">
              <span className="flex items-center gap-3 text-[15px] font-medium text-foreground">
                <span aria-hidden className="grid w-4 shrink-0 place-items-center">
                  <span className="size-2 rounded-full bg-ink" />
                </span>
                <span className="truncate">{user.name}</span>
              </span>
              <span className="truncate pl-7 text-[14px] text-muted-foreground">{user.email}</span>
            </DropdownMenuLabel>
            <DropdownMenuItem asChild className={cn(MENU_ITEM, settings && "bg-accent font-medium")}>
              <Link href="/portal/settings" aria-current={settings ? "page" : undefined}>
                <HugeiconsIcon icon={Settings01Icon} size={18} strokeWidth={1.8} className={settings ? "text-foreground" : "text-muted-foreground"} />
                Settings
              </Link>
            </DropdownMenuItem>
            <MenuPreferences />
            <DropdownMenuSeparator className={MENU_SEPARATOR} />
            <DropdownMenuItem
              onSelect={async () => {
                await authClient.signOut();
                window.location.replace("/login");
              }}
              className={MENU_ITEM}
            >
              <HugeiconsIcon icon={Logout01Icon} size={18} strokeWidth={1.8} className="text-muted-foreground" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav aria-label="Portal" className="min-w-0 max-lg:hidden">
        <ul className="flex items-center gap-1">
          {PORTAL_NAV.map((item) => {
            const active = item.href === current?.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  transitionTypes={direction(pathname, item.href)}
                  aria-current={active ? "page" : undefined}
                  className={cn(NAV_ITEM, "relative isolate", active && "font-medium hover:bg-transparent")}
                >
                  {active && <NavPill />}
                  {item.label}
                  {item.href === MESSAGES && unread > 0 && <Unread count={unread} />}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}

export function PortalAccountLinks({ user }: { user: PortalUser }) {
  const pathname = usePathname();
  const settings = isCurrent("/portal/settings", pathname);

  return (
    <>
      <span title={`Signed in as ${user.email}`} className="mr-1 hidden items-center gap-2 text-[15px] text-muted-foreground xl:inline-flex">
        <span aria-hidden className="size-2 rounded-full bg-ink" />
        <span className="max-w-40 truncate">
          {firstName(user)}’s portal
        </span>
      </span>
      <Link
        href="/portal/settings"
        transitionTypes={direction(pathname, "/portal/settings")}
        aria-current={settings ? "page" : undefined}
        className={cn(NAV_ITEM, "relative isolate", settings && "font-medium hover:bg-transparent")}
      >
        {settings && <NavPill />}
        Settings
      </Link>
    </>
  );
}
