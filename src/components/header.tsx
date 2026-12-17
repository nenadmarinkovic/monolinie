import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { SignOutButton } from "@/components/sign-out-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { getLang, getText } from "@/lib/lang";
import { navLinks } from "@/lib/nav";
import { getCurrentUser } from "@/lib/session";
import { HomeLink } from "@/components/site/home-link";
import { SiteMenu } from "@/components/site/site-menu";
import { StartLink } from "@/components/site/start-link";
import { HEADER_BAR, HEADER_LOGO, NAV_ITEM } from "@/components/site/header-styles";
import { COMMON } from "@/text/common";

async function PortalLink() {
  const t = await getText(COMMON);
  return (
    <Link href="/portal" className={NAV_ITEM}>
      {t.clientPortal}
    </Link>
  );
}

async function Account() {
  const user = await getCurrentUser();
  if (!user) return <PortalLink />;

  const t = await getText(COMMON);
  const firstName = user.name.split(" ")[0] || user.email;

  return (
    <Link href="/portal" className={NAV_ITEM} title={t.signedInAs(user.email)}>
      <span aria-hidden className="size-2 rounded-full bg-ink" />
      <span>{t.portalOf(firstName)}</span>
    </Link>
  );
}

async function SignOut() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <SignOutButton className={NAV_ITEM} />;
}

async function Menu() {
  const user = await getCurrentUser();
  return <SiteMenu portalName={user ? user.name.split(" ")[0] || user.email : undefined} />;
}

export async function Header() {
  const lang = await getLang();

  return (
    <>
      <div aria-hidden className="sky" />
      <header className={HEADER_BAR}>
        <HomeLink aria-label="Monolinie" className={HEADER_LOGO}>
          <Logo start className="size-9" />
        </HomeLink>
        <nav aria-label={COMMON[lang].main} className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navLinks(lang).map((link) => (
              <li key={link.href}>
                <a href={link.href} className={NAV_ITEM}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <StartLink />
          <div className="flex items-center gap-1 max-lg:hidden">
            <Suspense fallback={<PortalLink />}>
              <Account />
            </Suspense>
            <LanguageSwitcher />
            <ThemeToggle />
            <Suspense>
              <SignOut />
            </Suspense>
          </div>
          <Suspense fallback={<SiteMenu />}>
            <Menu />
          </Suspense>
        </div>
      </header>
    </>
  );
}
