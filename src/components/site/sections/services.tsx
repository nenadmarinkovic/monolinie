import { HugeiconsIcon } from "@hugeicons/react";
import { getLang } from "@/lib/lang";
import { TYPE_ICONS } from "@/lib/project-types";
import { SERVICES } from "@/text/home";
import { LABELS, TYPE_TEXT } from "@/text/labels";
import { SectionIntro } from "@/components/site/section-intro";
import { WorkingTogether } from "@/components/site/working-together";
import { BLOCK, BODY, TITLE } from "@/components/site/styles";

const TYPES = ["WEBSITE", "SHOP", "PLATFORM", "AUTOMATION"] as const;

export async function ServicesSection() {
  const lang = await getLang();
  const t = SERVICES[lang];

  return (
    <section id="services" className="scroll-mt-(--head)">
      <SectionIntro eyebrow={t.eyebrow} title={t.title}>
        {t.intro}
      </SectionIntro>

      <div className={BLOCK}>
        <ul className="grid grid-cols-2 gap-[clamp(12px,1.4vw,20px)] max-md:grid-cols-1">
          {TYPES.map((type) => (
            <li key={type} className="flex flex-col gap-8 surface-card p-[clamp(28px,3.3vw,48px)]">
              <HugeiconsIcon icon={TYPE_ICONS[type]} size={28} strokeWidth={1.4} aria-hidden className="text-muted-foreground" />
              <div>
                <h3 className={TITLE}>{LABELS[lang].type[type]}</h3>
                <p className={`mt-3 max-w-[30em] ${BODY}`}>{TYPE_TEXT[lang][type].description}</p>
              </div>
              <ul className="mt-auto flex flex-wrap gap-2">
                {t.items[type].map((item) => (
                  <li key={item} className="rounded-full bg-ink/6 px-3 py-1 text-[13px] text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <WorkingTogether />
    </section>
  );
}
