import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { BriefForm } from "@/components/start/brief-form";
import { BUDGETS } from "@/lib/briefs";
import { CONTACT_EMAIL } from "@/lib/nav";
import { TYPE } from "@/lib/project-meta";

const BUTTON =
  "inline-flex h-14 items-center gap-2.5 rounded-[28px] px-7.5 text-[16px] leading-none font-medium whitespace-nowrap transition-[translate,scale,border-color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 focus-visible:ring-3 focus-visible:ring-ink/25 focus-visible:outline-none active:translate-y-0 active:scale-97 active:duration-100 max-sm:h-13 max-sm:px-5.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100";

const STEPS = [
  { title: "Send your brief", detail: "A few lines are enough to get started." },
  { title: "Confirm your email", detail: "We send you a link to open your project." },
  { title: "Your project space opens", detail: "Follow progress and talk to the studio in the portal." },
  { title: "We get back to you", detail: "With questions or a first proposal." },
];

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section className="flex min-h-[calc(100dvh-var(--head))] flex-col px-edge pt-[clamp(56px,8.3vw,120px)] pb-16">
          <h1 className="max-w-[calc(100%-180px)] font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-md:max-w-none max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
            Software shaped around the way you work.{" "}
            <span className="mt-[.28em] block text-muted-foreground">
              From a simple website for your business to a custom app, built
              around you.
            </span>
          </h1>
          <div className="mt-[clamp(36px,4.2vw,60px)] flex flex-wrap items-center gap-3 max-sm:gap-2.5">
            <Link
              href="#start"
              className={`group/cta ${BUTTON} bg-ink text-ground`}
            >
              Start your project
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={20}
                strokeWidth={1.8}
                aria-hidden
                className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/cta:translate-x-1 motion-reduce:transition-none"
              />
            </Link>
            <Link
              href="/portal"
              className={`${BUTTON} bg-tile text-ink border border-hair hover:border-input`}
            >
              Go to portal
            </Link>
          </div>
        </section>
        <section
          id="start"
          className="scroll-mt-head px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(64px,8.3vw,120px)]"
        >
          <div className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-14 max-md:grid-cols-1">
            <div className="col-span-5 flex flex-col gap-[clamp(40px,4.4vw,64px)] self-start md:sticky md:top-[calc(var(--head)+40px)] max-md:col-span-full">
              <div>
                <h2 className="font-serif text-[clamp(28px,2.8vw,40px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance max-sm:text-[26px]">
                  Start your project.
                </h2>
                <p className="mt-4 max-w-[26em] text-[clamp(17px,1.4vw,20px)] leading-normal text-muted-foreground">
                  Tell us what you have in mind. Rough ideas are welcome.
                </p>
              </div>
              <div>
                <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                  What happens next
                </p>
                <ol className="mt-6 flex flex-col gap-5">
                  {STEPS.map((step, index) => (
                    <li
                      key={step.title}
                      className="grid grid-cols-[2.5rem_1fr] text-[16px] leading-normal"
                    >
                      <span className="text-muted-foreground tabular-nums">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span>
                        {step.title}
                        <span className="block text-[15px] text-muted-foreground">
                          {step.detail}
                        </span>
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 text-[15px] text-muted-foreground">
                  Prefer email?{" "}
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="text-ink underline decoration-hair underline-offset-4 transition-colors hover:decoration-ink"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </p>
              </div>
            </div>
            <div className="col-span-6 col-start-7 max-md:col-span-full">
              <BriefForm types={TYPES} budgets={BUDGETS} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
