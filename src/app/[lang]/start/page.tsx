import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { NextSteps } from "@/components/portal/next-steps";
import { PortalPage } from "@/components/portal/page-header";
import { BriefForm } from "@/components/start/brief-form";
import { BUDGETS } from "@/lib/briefs";
import { CONTACT_EMAIL } from "@/lib/nav";
import { getLang, siteMetadata } from "@/lib/lang";
import { typeOptions } from "@/lib/project-meta";
import { START } from "@/text/start";

export function generateMetadata(): Promise<Metadata> {
  return siteMetadata("/start", {
    en: { title: START.en.metaTitle, description: START.en.metaDescription },
    de: { title: START.de.metaTitle, description: START.de.metaDescription },
  });
}

export default async function StartPage() {
  const lang = await getLang();
  const t = START[lang];

  return (
    <>
      <Header />
      <main className="min-h-[calc(100svh-var(--head))] px-edge pt-[clamp(24px,3vw,40px)] pb-20">
        <PortalPage
          title={t.title}
          description={t.description}
          split
          aside={
            <NextSteps steps={t.sent.next}>
              <p className="mt-2 text-[15px] text-muted-foreground">
                {t.preferEmail}{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-ink transition-colors hover:text-muted-foreground">
                  {CONTACT_EMAIL}
                </a>
              </p>
            </NextSteps>
          }
        >
          <BriefForm types={typeOptions(lang)} budgets={BUDGETS} />
        </PortalPage>
      </main>
      <Footer />
    </>
  );
}
