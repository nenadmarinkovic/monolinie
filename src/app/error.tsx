"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { HEADER_BAR, HEADER_LOGO } from "@/components/site/header-styles";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <>
      <header className={HEADER_BAR}>
        <Link href="/" aria-label="Monolinie" className={HEADER_LOGO}>
          <Logo className="size-9" />
        </Link>
      </header>
      <main className="flex min-h-[calc(100svh-var(--head))] flex-col items-center px-edge pt-[clamp(56px,8.3vw,120px)] pb-16 text-center">
        <h1 className="font-serif text-[clamp(30px,3.2vw,44px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance">Something went wrong.</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-balance text-muted-foreground">Try again, or come back in a few minutes.</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          <Button size="lg" className={buttonClass} onClick={() => retry()}>
            Try again
          </Button>
          <Button size="lg" variant="outline" className={`${buttonClass} border`} asChild>
            <Link href="/">Go to home</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
