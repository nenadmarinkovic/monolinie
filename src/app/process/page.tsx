import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageIntro } from "@/components/site/page-intro";
import { StartCta } from "@/components/site/start-cta";

export const metadata: Metadata = {
  title: "Process · Monolinie",
  description: "How a project with Monolinie runs, from first brief to launch and care.",
};

const STAGES = [
  {
    title: "Brief",
    time: "Day 1",
    text: "You tell us what you have in mind, in a few lines or a few pages. Your project space opens in the client portal straight away.",
  },
  {
    title: "Proposal",
    time: "Within a week",
    text: "We ask questions, then send a proposal with scope, milestones, timeline and a fixed price. Nothing starts until you approve it.",
  },
  {
    title: "Design",
    time: "2–4 weeks",
    text: "We shape the structure and look together, with clickable prototypes you can try on your own phone and laptop.",
  },
  {
    title: "Build",
    time: "4–12 weeks",
    text: "We build in milestones. Each one goes live on a preview link, so you see real progress every week, not just at the end.",
  },
  {
    title: "Launch",
    time: "1 week",
    text: "We test, move your content, set up hosting and go live. You get a walkthrough and documentation for your team.",
  },
  {
    title: "Care",
    time: "Ongoing",
    text: "Updates, backups, monitoring and small improvements on a monthly plan, so your software stays fast and secure.",
  },
];

export default function ProcessPage() {
  return (
    <>
      <Header />
      <main>
        <PageIntro eyebrow="Process" title="From first brief to launch, and after.">
          Six steps, the same for a small website and a large application. You follow every one of them in your client portal.
        </PageIntro>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <ol className="flex flex-col gap-[clamp(40px,4.4vw,64px)]">
            {STAGES.map((stage, index) => (
              <li key={stage.title} className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-3 max-md:grid-cols-1">
                <span className="col-span-2 font-serif text-[clamp(40px,5vw,72px)] leading-none tracking-[-0.03em] text-ink/20 tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="col-span-4 max-md:col-span-full">
                  <h2 className="font-serif text-[clamp(26px,2.4vw,34px)] leading-[1.15] tracking-[-0.015em]">{stage.title}</h2>
                  <p className="mt-2 text-[15px] text-muted-foreground">{stage.time}</p>
                </div>
                <p className="col-span-5 col-start-8 text-[clamp(16px,1.3vw,18px)] leading-normal text-muted-foreground max-md:col-span-full">
                  {stage.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <StartCta title="Ready for step one?" text="Send a brief. It takes about two minutes." />
      </main>
      <Footer />
    </>
  );
}
