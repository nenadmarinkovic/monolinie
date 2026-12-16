import Link from "next/link";
import { Logo } from "@/components/logo";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme-toggle";

const LINKS = [
  { href: "#services", label: "What we do" },
  { href: "#process", label: "Process" },
  { href: "#pricing", label: "Pricing" },
  { href: "#contact", label: "Contact" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 flex h-head items-center gap-6 bg-ground/82 px-edge backdrop-blur-[10px]">
      <Link href="/" aria-label="Monolinie" className="text-ink">
        <Logo className="size-9" />
      </Link>
      <nav aria-label="Main" className="hidden md:block">
        <ul className="flex items-center gap-1">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="rounded-full px-3.5 py-2 text-[15px] text-ink transition-colors hover:bg-ink/7">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-1">
        <Link href="/portal" className="rounded-full px-3.5 py-2 text-[15px] text-ink transition-colors hover:bg-ink/7">
          Client portal
        </Link>
        <LanguageSwitcher />
        <ThemeToggle />
      </div>
    </header>
  );
}
