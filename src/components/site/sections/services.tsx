import { HugeiconsIcon } from "@hugeicons/react";
import { getLang } from "@/lib/lang";
import { TYPE_ICONS } from "@/lib/project-types";
import { SERVICES } from "@/text/home";
import { LABELS, TYPE_TEXT } from "@/text/labels";
import { SectionIntro } from "@/components/site/section-intro";
import { BLOCK, BODY, ITEM, TITLE } from "@/components/site/styles";

const TYPES = ["WEBSITE", "SHOP", "PLATFORM", "AUTOMATION"] as const;

function PreviewWindow({ host }: { host: string }) {
  return (
    <div aria-hidden className="flex min-h-56 flex-1 flex-col surface-card p-3">
      <div className="flex items-center gap-2 rounded-full bg-ink/6 px-4 py-2 text-[13px] text-muted-foreground">
        <span className="size-1.5 shrink-0 rounded-full bg-ink" />
        {host}
      </div>
      <div className="mt-3 grid flex-1 grid-cols-3 grid-rows-[1.6fr_1fr] gap-3">
        <div className="col-span-3 flex flex-col justify-end gap-2 rounded-xl bg-ink/6 p-4">
          <span className="h-2.5 w-3/5 rounded-full bg-ink/25" />
          <span className="h-2.5 w-2/5 rounded-full bg-ink/12" />
        </div>
        <div className="rounded-xl bg-ink/6" />
        <div className="rounded-xl bg-ink/6" />
        <div className="rounded-xl bg-ink/6" />
      </div>
    </div>
  );
}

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

      <div className={BLOCK}>
        <h3 className={TITLE}>{t.together}</h3>
        <ul className="mt-[clamp(28px,2.8vw,40px)] grid grid-cols-[1.15fr_1fr_1fr] gap-[clamp(12px,1.4vw,20px)] max-lg:grid-cols-2 max-sm:grid-cols-1">
          {t.principles.map((principle, n) => (
            <li
              key={principle.title}
              className="flex flex-col justify-between gap-10 overflow-hidden surface-soft p-[clamp(24px,2.2vw,32px)] first:row-span-2 max-lg:first:col-span-2 max-lg:first:row-span-1 max-sm:gap-6 max-sm:first:col-span-1"
            >
              {n === 0 && <PreviewWindow host={t.previewHost} />}
              <div className={n === 0 ? "" : "flex h-full flex-col justify-between gap-10 max-sm:gap-3"}>
                <h4 className={n === 0 ? TITLE : ITEM}>{principle.title}</h4>
                <p className={`text-pretty ${BODY} ${n === 0 ? "mt-3 max-w-[32em]" : ""}`}>{principle.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
