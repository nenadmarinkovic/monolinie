import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NAV_LINKS } from "@/lib/nav";
import { getCurrentUser } from "@/lib/session";
import { HEADER_BAR, HEADER_LOGO, NAV_ITEM } from "@/components/site/header-styles";

function PortalLink() {
  return (
    <Link href="/portal" className={NAV_ITEM}>
      Client portal
    </Link>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) return <PortalLink />;

  const firstName = user.name.split(" ")[0] || user.email;

  return (
    <Link href="/portal" className={`${NAV_ITEM} max-sm:hidden`} title={`Signed in as ${user.email}`}>
      <span aria-hidden className="size-2 rounded-full bg-ink" />
      <span>
        <span className="sr-only">Signed in as </span>
        {firstName}
      </span>
    </Link>
  );
}

async function SignOut() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <SignOutButton className={NAV_ITEM} />;
}

export function Header() {
  return (
    <header className={HEADER_BAR}>
      <Link href="/" aria-label="Monolinie" className={HEADER_LOGO}>
        <Logo className="size-9" />
      </Link>
      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className={NAV_ITEM}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <Suspense fallback={<PortalLink />}>
          <Account />
        </Suspense>
        <LanguageSwitcher />
        <ThemeToggle />
        <Suspense>
          <SignOut />
        </Suspense>
      </div>
    </header>
  );
}
