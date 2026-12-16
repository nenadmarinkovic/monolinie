import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PortalPage } from "@/components/portal/page-header";
import { BriefForm } from "@/components/start/brief-form";
import { BUDGETS } from "@/lib/briefs";
import { CONTACT_EMAIL } from "@/lib/nav";
import { TYPE } from "@/lib/project-meta";

export const metadata: Metadata = {
  title: "Start a project · Monolinie",
  description: "Tell Monolinie what you have in mind. Rough ideas are welcome.",
};

const TYPES = Object.entries(TYPE).map(([value, label]) => ({ value, label }));

export default function StartPage() {
  return (
    <>
      <Header />
      <main className="min-h-[calc(100svh-var(--head))] px-edge pt-[clamp(24px,3vw,40px)] pb-20">
        <PortalPage
          title="Start a project"
          description="Tell us what you have in mind. It takes about two minutes."
          narrow
          aside={
            <p className="text-[15px] text-muted-foreground">
              Prefer email?{" "}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
                {CONTACT_EMAIL}
              </a>
            </p>
          }
        >
          <BriefForm types={TYPES} budgets={BUDGETS} />
        </PortalPage>
      </main>
      <Footer />
    </>
  );
}
