"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Logout01Icon, Moon02Icon, Settings01Icon, Sun03Icon, UnfoldMoreIcon, UserIcon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar";
import { authClient } from "@/lib/auth-client";

export type NavUserProps = {
  user: { name: string; email: string; image: string | null; role: "CLIENT" | "ADMIN" };
};

function UserIdentity({ user }: NavUserProps) {
  return (
    <>
      <Avatar className={user.image ? "size-8 rounded-lg" : "size-8 rounded-lg after:hidden"}>
        {user.image && <AvatarImage src={user.image} alt="" />}
        <AvatarFallback className="rounded-lg bg-transparent text-sidebar-foreground">
          <HugeiconsIcon icon={UserIcon} size={16} strokeWidth={1.8} />
        </AvatarFallback>
      </Avatar>
      <span className="grid flex-1 text-left text-sm leading-tight">
        <span className="truncate font-medium">{user.name}</span>
        <span className="truncate text-xs text-muted-foreground">{user.email}</span>
      </span>
    </>
  );
}

export function NavUser({ user }: NavUserProps) {
  const router = useRouter();
  const { isMobile } = useSidebar();
  const { resolvedTheme, setTheme } = useTheme();
  const dark = resolvedTheme === "dark";

  async function signOut() {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className={`rounded-lg pr-3 pl-1 transition-[width,height,padding,background-color] data-open:bg-sidebar-accent ${user.image ? "gap-2.5" : "gap-1"}`}
            >
              <UserIdentity user={user} />
              <HugeiconsIcon icon={UnfoldMoreIcon} strokeWidth={1.8} className="ml-auto" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={8}
            className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
          >
            <DropdownMenuLabel className={`flex items-center px-0.5 py-1 font-normal ${user.image ? "gap-2.5" : "gap-0.5"}`}>
              <UserIdentity user={user} />
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem asChild>
                <Link href="/portal/settings">
                  <HugeiconsIcon icon={Settings01Icon} strokeWidth={1.8} />
                  Settings
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTheme(dark ? "light" : "dark")}>
                <HugeiconsIcon icon={dark ? Sun03Icon : Moon02Icon} strokeWidth={1.8} />
                {dark ? "Light theme" : "Dark theme"}
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/">
                  <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} />
                  Monolinie website
                </Link>
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={signOut}>
              <HugeiconsIcon icon={Logout01Icon} strokeWidth={1.8} />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
