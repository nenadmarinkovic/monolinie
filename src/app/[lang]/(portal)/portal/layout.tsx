import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { PageTransition } from "@/components/page-transition";
import { AutoRefresh } from "@/components/portal/auto-refresh";
import { HelpLink } from "@/components/portal/help-link";
import { PortalFooter } from "@/components/portal/portal-footer";
import { PortalAccountLinks, PortalNav } from "@/components/portal/portal-nav";
import { HEADER_BAR, HEADER_LOGO, NAV_ITEM } from "@/components/site/header-styles";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCounts } from "@/lib/notifications";
import { getText } from "@/lib/lang";
import { requireUser } from "@/lib/session";
import { COMMON } from "@/text/common";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function PortalLayout({ children }: LayoutProps<"/[lang]/portal">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-page" />}>
      <PortalShell>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const account = { name: user.name, email: user.email };
  const counts = await getCounts();
  const t = await getText(COMMON);

  return (
    <div className="flex min-h-svh flex-col">
      <AutoRefresh />
      <div aria-hidden className="sky sky-flat" />
      <header className={HEADER_BAR}>
        <Link href="/portal" aria-label={t.clientPortal} className={HEADER_LOGO}>
          <Logo start className="size-9" />
        </Link>
        <PortalNav user={account} counts={counts} />
        <div className="ml-auto flex items-center gap-1 max-lg:hidden">
          <PortalAccountLinks user={account} />
          <LanguageSwitcher />
          {user.role === "CLIENT" && <HelpLink />}
          <ThemeToggle />
          <SignOutButton className={NAV_ITEM} />
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col px-edge pt-[clamp(24px,3vw,40px)] pb-20">
        <PageTransition className="flex flex-1 flex-col" stable={["/portal/settings"]}>
          {children}
        </PageTransition>
      </main>
      <PortalFooter />
    </div>
  );
}
