import { ProcessSteps } from "@/components/site/process-steps";
import { SectionIntro } from "@/components/site/section-intro";
import { BLOCK } from "@/components/site/styles";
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
        <ProcessSteps stages={t.stages} scene={t.scene} />
      </div>
    </section>
  );
}
