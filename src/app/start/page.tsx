import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { BriefForm } from "@/components/start/brief-form";
import { BUDGETS } from "@/lib/briefs";
import { CONTACT_EMAIL } from "@/lib/nav";
import { TYPE } from "@/lib/project-meta";

export const metadata: Metadata = {
  title: "Start a project · Monolinie",
  description: "Tell Monolinie what you have in mind. Rough ideas are welcome.",
};

const STEPS = [
  { title: "Send your brief", detail: "A few lines are enough to get started." },
  { title: "Confirm your email", detail: "We send you a link to open your project." },
  { title: "Your project space opens", detail: "Follow progress and talk to the studio in the portal." },
  { title: "We get back to you", detail: "With questions or a first proposal." },
];

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

export default function StartPage() {
  return (
    <>
      <Header />
      <main className="px-edge pt-[clamp(40px,6vw,88px)] pb-[clamp(64px,8.3vw,120px)]">
        <div className="mx-auto w-full max-w-190">
          <h1 className="mb-6 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">Start a project</h1>
          <BriefForm types={TYPES} budgets={BUDGETS} />
        </div>

        <section aria-labelledby="next-heading" className="mx-auto mt-[clamp(72px,9vw,128px)] w-full max-w-190 border-t border-hair pt-10">
          <h2 id="next-heading" className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
            What happens next
          </h2>
          <ol className="mt-6 grid grid-cols-4 gap-6 max-md:grid-cols-2 max-sm:grid-cols-1">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-1.5 text-[15px] leading-snug">
                <span className="text-muted-foreground tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                <span>{step.title}</span>
                <span className="text-[14px] text-muted-foreground">{step.detail}</span>
              </li>
            ))}
          </ol>
          <p className="mt-10 text-[15px] text-muted-foreground">
            Prefer email?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
              {CONTACT_EMAIL}
            </a>
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
