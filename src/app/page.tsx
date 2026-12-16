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

const BUTTON =
  "inline-flex h-14 items-center gap-2.5 rounded-[28px] px-7.5 text-[16px] leading-none font-medium whitespace-nowrap transition-[translate,scale,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ink/25 focus-visible:outline-none active:translate-y-0 active:scale-97 active:duration-100 max-sm:h-13 max-sm:px-5.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="flex min-h-[calc(100dvh-var(--head))] flex-col px-edge pt-[clamp(56px,8.3vw,120px)] pb-16">
          <h1 className="max-w-[calc(100%-180px)] font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-md:max-w-none max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
            Software shaped around the way you work.{" "}
            <span className="mt-[.28em] block text-muted-foreground">
              From a simple website for your business to a custom app, built around you.
            </span>
          </h1>
          <div className="mt-[clamp(36px,4.2vw,60px)] flex flex-wrap items-center gap-3 max-sm:gap-2.5">
            <Link href="/start" className={`group/cta ${BUTTON} bg-ink text-ground`}>
              Start your project
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={20}
                strokeWidth={1.8}
                aria-hidden
                className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/cta:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
            <Link href="/portal" className={`${BUTTON} bg-tile text-ink border border-hair hover:border-input`}>
              Go to portal
            </Link>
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
