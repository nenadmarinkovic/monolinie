import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found · Monolinie",
};

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="flex min-h-[calc(100svh-var(--head))] flex-col items-center px-edge pt-[clamp(56px,8.3vw,120px)] pb-16 text-center">
        <p className="font-serif text-[clamp(112px,13vw,184px)] leading-[.8] tracking-[-0.04em]">404</p>
        <h1 className="mt-[clamp(32px,3.4vw,48px)] font-serif text-[clamp(26px,2.3vw,32px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance">This page doesn’t exist.</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-balance text-muted-foreground">It may have moved, or the link has a typo.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          <Button size="lg" className={buttonClass} asChild>
            <Link href="/">Go to home</Link>
          </Button>
          <Button size="lg" variant="outline" className={`${buttonClass} border`} asChild>
            <Link href="/portal">Go to portal</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
