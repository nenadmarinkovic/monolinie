import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Faq } from "@/components/site/faq";
import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, GRID, MAIN, NEXT_BLOCK, SECTION, TITLE } from "@/components/site/styles";
import type { ProjectType } from "@/generated/prisma/enums";
import { sitePath } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { PRICING } from "@/text/home";
import { LABELS } from "@/text/labels";

export async function PricingSection() {
  const lang = await getLang();
  const t = PRICING[lang];

  return (
    <section id="pricing" className={SECTION}>
      <SectionIntro eyebrow={t.eyebrow} title={t.title}>
        {t.intro}
      </SectionIntro>

      <div className={BLOCK}>
        <ul className="grid grid-cols-3 gap-[clamp(12px,1.4vw,20px)] max-lg:grid-cols-1">
          {t.plans.map((plan) => {
            return (
              <li
                key={plan.type}
                className="row-span-3 grid grid-rows-subgrid gap-y-0 p-[clamp(28px,3.1vw,48px)] surface-card"
              >
                <div>
                  <h3 className="font-serif text-[clamp(24px,1.9vw,28px)] leading-[1.2] tracking-[-0.015em]">{LABELS[lang].type[plan.type as ProjectType]}</h3>
                  <p className="mt-3 max-w-[30em] text-[16px] leading-relaxed text-pretty text-muted-foreground">{plan.text}</p>
                </div>
                <ul className="mt-[clamp(145px,13vw,197px)] flex flex-col gap-3.5 text-[16px] leading-normal">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Link
                  href={sitePath(lang, "/start")}
                  className="group/plan mt-[clamp(36px,3.4vw,52px)] inline-flex h-13 items-center justify-between gap-2 self-end rounded-full bg-ink/5 pr-5 pl-6 text-[16px] font-medium transition-[scale,background-color,color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] outline-none hover:bg-ink hover:text-ground focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-98 motion-reduce:transition-none"
                >
                  {t.cta}
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={20}
                    strokeWidth={1.6}
                    aria-hidden
                    className="transition-transform duration-300 group-hover/plan:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={NEXT_BLOCK}>
        <div className={`${GRID} gap-y-8`}>
          <h3 className={`${ASIDE} ${TITLE}`}>{t.questionsTitle}</h3>
          <div className={`${MAIN} -mt-3`}>
            <Faq items={t.questions} />
          </div>
        </div>
      </div>
    </section>
  );
}
