"use client";

import Link from "next/link";
import { useLang } from "@/components/lang-provider";
import { Logo } from "@/components/logo";
import { HEADER_BAR, HEADER_LOGO } from "@/components/site/header-styles";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { sitePath } from "@/lib/i18n";
import { PROBLEM } from "@/text/common";

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  const lang = useLang();
  const t = PROBLEM[lang];

  return (
    <>
      <div aria-hidden className="sky" />
      <header className={HEADER_BAR}>
        <Link href={sitePath(lang, "/")} aria-label="Monolinie" className={HEADER_LOGO}>
          <Logo className="size-9" />
        </Link>
      </header>
      <main className="flex min-h-[calc(100svh-var(--head))] flex-col items-center px-edge pt-[clamp(56px,8.3vw,120px)] pb-16 text-center">
        <h1 className="font-serif text-[clamp(30px,3.2vw,44px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance">{t.heading}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-balance text-muted-foreground">{t.detail}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          <Button size="lg" className={buttonClass} onClick={() => retry()}>
            {t.retry}
          </Button>
          <Button size="lg" variant="outline" className={`${buttonClass} border`} asChild>
            <Link href={sitePath(lang, "/")}>{t.home}</Link>
          </Button>
        </div>
      </main>
    </>
  );
}
