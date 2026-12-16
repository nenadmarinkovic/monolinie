import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { NAV_LINKS } from "@/lib/nav";
import { getCurrentUser } from "@/lib/session";

const NAV_ITEM =
  "inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-[15px] text-ink transition-colors outline-none hover:bg-ink/7 focus-visible:ring-3 focus-visible:ring-ink/25 disabled:opacity-50";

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
    <>
      <Link href="/portal" className={`${NAV_ITEM} max-sm:hidden`} title={`Signed in as ${user.email}`}>
        <span aria-hidden className="size-2 rounded-full bg-ink" />
        <span>
          <span className="sr-only">Signed in as </span>
          {firstName}
        </span>
      </Link>
      <SignOutButton className={NAV_ITEM} />
    </>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-head items-center gap-6 bg-ground/82 px-edge backdrop-blur-[10px]">
      <Link href="/" aria-label="Monolinie" className="text-ink">
        <Logo className="size-9" />
      </Link>
      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="rounded-full px-3.5 py-2 text-[15px] text-ink transition-colors hover:bg-ink/7">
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
      </div>
    </header>
  );
}
