import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, BODY, GRID, INDEX, MAIN, TITLE, index } from "@/components/site/styles";
import { getText } from "@/lib/lang";
import { PROCESS } from "@/text/home";

export async function ProcessSection() {
  const t = await getText(PROCESS);

  return (
    <section id="process" className="scroll-mt-(--head)">
      <SectionIntro eyebrow={t.eyebrow} title={t.title}>
        {t.intro}
      </SectionIntro>

      <div className={BLOCK}>
        <ol className="flex flex-col gap-[clamp(40px,4.4vw,64px)]">
          {t.stages.map((stage, n) => (
            <li key={stage.title} className={`${GRID} gap-y-3`}>
              <div className={`${ASIDE} grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 max-sm:grid-cols-1`}>
                <span className={`${INDEX} pt-2.5 max-sm:hidden`}>{index(n)}</span>
                <div>
                  <h3 className={TITLE}>{stage.title}</h3>
                  <p className="mt-2 text-[15px] text-muted-foreground">{stage.time}</p>
                </div>
              </div>
              <p className={`${MAIN} max-w-[34em] ${BODY}`}>{stage.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
