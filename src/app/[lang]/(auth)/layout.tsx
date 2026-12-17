import type { Metadata } from "next";
import Link from "next/link";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Logo } from "@/components/logo";
import { PortalFooter } from "@/components/portal/portal-footer";
import { ThemeToggle } from "@/components/theme-toggle";
import { sitePath } from "@/lib/i18n";
import { getLang } from "@/lib/lang";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function AuthLayout({ children }: LayoutProps<"/[lang]">) {
  const lang = await getLang();

  return (
    <div className="flex min-h-dvh flex-col">
      <div aria-hidden className="sky" />
      <header className="flex h-head items-center px-edge">
        <Link href={sitePath(lang, "/")} aria-label="Monolinie" className="text-ink">
          <Logo start className="size-9" />
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col px-edge pt-[clamp(40px,7vw,104px)] pb-16">{children}</main>
      <PortalFooter />
    </div>
  );
}
