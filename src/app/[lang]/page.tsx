import type { Metadata } from "next";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ContactSection } from "@/components/site/sections/contact";
import { PricingSection } from "@/components/site/sections/pricing";
import { ProcessSection } from "@/components/site/sections/process";
import { ServicesSection } from "@/components/site/sections/services";
import { StartCta } from "@/components/site/start-cta";
import { StructuredData } from "@/components/site/structured-data";
import { sitePath } from "@/lib/i18n";
import { getLang, siteMetadata } from "@/lib/lang";
import { COMMON } from "@/text/common";
import { HOME } from "@/text/home";

const BUTTON =
  "inline-flex h-14 items-center gap-2.5 rounded-full px-7.5 text-[16px] leading-none font-medium whitespace-nowrap transition-[translate,scale,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ink/25 focus-visible:outline-none active:translate-y-0 active:scale-97 active:duration-100 max-sm:h-13 max-sm:px-5.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

export function generateMetadata(): Promise<Metadata> {
  return siteMetadata("/", {
    en: { title: HOME.en.title, description: COMMON.en.description },
    de: { title: HOME.de.title, description: COMMON.de.description },
  });
}

export default async function Home() {
  const lang = await getLang();
  const t = HOME[lang];

  return (
    <>
      <StructuredData />
      <Header />
      <main>
        <section className="min-h-[calc(100dvh-var(--head))] px-edge">
          <div className="flex h-[calc(50dvh-var(--head))] min-h-55 items-center">
            <div className="relative w-full">
              <h1 className="font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
                {t.claim}{" "}
                <span className="mt-[.28em] block text-muted-foreground">
                  {t.turn}
                </span>
              </h1>
              <div className="absolute inset-x-0 top-full mt-[clamp(32px,3.4vw,52px)] flex flex-wrap items-center gap-3 max-sm:gap-2.5">
                <Link href={sitePath(lang, "/start")} className={`group/cta ${BUTTON} bg-ink text-ground`}>
                  {COMMON[lang].startYourProject}
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={20}
                    strokeWidth={1.8}
                    aria-hidden
                    className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/cta:translate-x-1 motion-reduce:transition-none"
                  />
                </Link>
                <Link href="/portal" className={`${BUTTON} bg-tile text-ink border border-hair hover:border-input`}>
                  {t.portal}
                </Link>
              </div>
            </div>
          </div>
        </section>
        <ServicesSection />
        <ProcessSection />
        <PricingSection />
        <ContactSection />
        <StartCta />
      </main>
      <Footer />
    </>
  );
}
