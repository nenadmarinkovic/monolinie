import { Suspense } from "react";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { PageTransition } from "@/components/page-transition";
import { PortalFooter } from "@/components/portal/portal-footer";
import { PortalBreadcrumb } from "@/components/portal/portal-breadcrumb";
import { PortalAccountLinks, PortalNav } from "@/components/portal/portal-nav";
import { HEADER_BAR, HEADER_LOGO, NAV_ITEM } from "@/components/site/header-styles";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/session";

export default function PortalLayout({ children, breadcrumb }: LayoutProps<"/portal">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-ground" />}>
      <PortalShell breadcrumb={breadcrumb}>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children, breadcrumb }: { children: React.ReactNode; breadcrumb: React.ReactNode }) {
  const user = await requireUser();
  const account = { name: user.name, email: user.email };

  return (
    <div className="flex min-h-svh flex-col bg-ground">
      <header className={HEADER_BAR}>
        <Link href="/portal" aria-label="Client portal" className={HEADER_LOGO}>
          <Logo className="size-9" />
        </Link>
        <PortalNav user={account} />
        <div className="ml-auto flex items-center gap-1">
          <PortalAccountLinks user={account} />
          <LanguageSwitcher />
          <ThemeToggle />
          <SignOutButton className={`${NAV_ITEM} max-sm:hidden`} />
        </div>
      </header>

      <main className="flex w-full flex-1 flex-col px-edge pt-[clamp(24px,3vw,40px)] pb-20">
        <PageTransition className="flex flex-1 flex-col" stable={["/portal/settings"]}>
          <div className="mb-6 empty:hidden">
            <Suspense fallback={<PortalBreadcrumb />}>{breadcrumb}</Suspense>
          </div>
          {children}
        </PageTransition>
      </main>
      <PortalFooter />
    </div>
  );
}
