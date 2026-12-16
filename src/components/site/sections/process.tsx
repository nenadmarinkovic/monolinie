import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, BODY, GRID, INDEX, MAIN, TITLE, index } from "@/components/site/styles";

const STAGES = [
  {
    title: "Brief",
    time: "Day 1",
    text: "You describe what you have in mind, in a few lines or a few pages. Your project space opens in the client portal straight away.",
  },
  {
    title: "Proposal",
    time: "Within a week",
    text: "After a few questions, you get a proposal with scope, milestones, timeline and a fixed price. Nothing starts until you approve it.",
  },
  {
    title: "Design",
    time: "1–4 weeks",
    text: "Structure and look take shape with your input, with clickable prototypes you can try on your own phone and laptop.",
  },
  {
    title: "Build",
    time: "2–12 weeks",
    text: "The work is split into milestones. Each one goes live on your-\u2060project.monolinie.com, so you see real progress every week, not just at the end.",
  },
  {
    title: "Launch",
    time: "1 week",
    text: "Testing, moving your content, setting up hosting and going live. You get a walkthrough and documentation for your team.",
  },
  {
    title: "Care",
    time: "Ongoing",
    text: "Updates, backups, monitoring and small improvements on a monthly plan, so your software stays fast and secure.",
  },
];

export function ProcessSection() {
  return (
    <section id="process" className="scroll-mt-(--head)">
      <SectionIntro eyebrow="Process" title="Six steps, from brief to launch.">
        The same for a small website and a large platform, and you follow every one of them in your client portal.
      </SectionIntro>

      <div className={BLOCK}>
        <ol className="flex flex-col gap-[clamp(40px,4.4vw,64px)]">
          {STAGES.map((stage, n) => (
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
