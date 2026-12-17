import { ProcessSteps } from "@/components/site/process-steps";
import { SectionIntro } from "@/components/site/section-intro";
import { SECTION } from "@/components/site/styles";
import { getText } from "@/lib/lang";
import { PROCESS } from "@/text/home";

export async function ProcessSection() {
  const t = await getText(PROCESS);

  return (
    <section id="process" className={SECTION}>
      <ProcessSteps stages={t.stages}>
        <SectionIntro center eyebrow={t.eyebrow} title={t.title}>
          {t.intro}
        </SectionIntro>
      </ProcessSteps>
    </section>
  );
}
