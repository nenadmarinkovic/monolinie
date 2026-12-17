import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { sitePath } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { NOT_FOUND } from "@/text/common";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(NOT_FOUND)).title };
}

export default async function NotFound() {
  const lang = await getLang();
  const t = NOT_FOUND[lang];

  return (
    <>
      <Header />
      <main className="flex min-h-[calc(100svh-var(--head))] flex-col items-center px-edge pt-[clamp(56px,8.3vw,120px)] pb-16 text-center">
        <p className="font-serif text-[clamp(112px,13vw,184px)] leading-[.8] tracking-[-0.04em]">404</p>
        <h1 className="mt-[clamp(32px,3.4vw,48px)] font-serif text-[clamp(26px,2.3vw,32px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance">{t.heading}</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-balance text-muted-foreground">{t.detail}</p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-2.5">
          <Button size="lg" className={buttonClass} asChild>
            <Link href={sitePath(lang, "/")}>{t.home}</Link>
          </Button>
          <Button size="lg" variant="outline" className={`${buttonClass} border`} asChild>
            <Link href="/portal">{t.portal}</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </>
  );
}
