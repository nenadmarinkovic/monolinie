import Link from "next/link";
import { Logo } from "@/components/logo";
import { PortalFooter } from "@/components/portal/portal-footer";
import { ThemeToggle } from "@/components/theme-toggle";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-head items-center px-edge">
        <Link href="/" aria-label="Monolinie" className="text-ink">
          <Logo className="size-9" />
        </Link>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 flex-col px-edge pt-[clamp(40px,7vw,104px)] pb-16">{children}</main>
      <PortalFooter />
    </div>
  );
}
