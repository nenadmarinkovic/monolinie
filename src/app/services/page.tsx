import type { Metadata } from "next";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrowserIcon, DashboardBrowsingIcon, PenTool03Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageIntro } from "@/components/site/page-intro";
import { StartCta } from "@/components/site/start-cta";

export const metadata: Metadata = {
  title: "What we do · Monolinie",
  description: "Websites, web applications, mobile apps and design, built around the way you work.",
};

const SERVICES = [
  {
    icon: BrowserIcon,
    title: "Websites",
    text: "Fast, clear sites for businesses, studios and shops. Easy for your team to update, without calling a developer.",
    items: ["Company and portfolio sites", "Online shops", "Content management", "Multilingual sites"],
  },
  {
    icon: DashboardBrowsingIcon,
    title: "Web applications",
    text: "Custom tools that replace spreadsheets and manual work: booking systems, client portals, dashboards and internal software.",
    items: ["Client and member portals", "Booking and ordering", "Dashboards and reporting", "Integrations and APIs"],
  },
  {
    icon: SmartPhone01Icon,
    title: "Mobile apps",
    text: "Apps for iPhone and Android, built from one codebase, so they stay in step and stay affordable to maintain.",
    items: ["iOS and Android", "Offline-first apps", "Push notifications", "App Store release"],
  },
  {
    icon: PenTool03Icon,
    title: "Design",
    text: "Interfaces and identities that feel considered. From a first prototype to a design system your product can grow with.",
    items: ["Interface design", "Prototypes", "Brand and logo", "Design systems"],
  },
];

const PRINCIPLES = [
  { title: "Small and direct", text: "You work with the people who design and build your project. No account managers in between." },
  { title: "Built to last", text: "Clean code, sensible tools and documentation, so your software doesn’t become a problem in two years." },
  { title: "Open the whole way", text: "Progress, decisions and invoices live in your client portal. You always know where things stand." },
];

export default function ServicesPage() {
  return (
    <>
      <Header />
      <main>
        <PageIntro eyebrow="What we do" title="We design and build software for the web, and for your pocket.">
          From a simple website for your business to a custom app. Every project starts with how you work, not with a template.
        </PageIntro>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <ul className="grid grid-cols-2 gap-[clamp(12px,1.4vw,20px)] max-md:grid-cols-1">
            {SERVICES.map((service) => (
              <li key={service.title} className="flex flex-col gap-8 rounded-[28px] bg-tile p-[clamp(28px,3.3vw,48px)]">
                <HugeiconsIcon icon={service.icon} size={30} strokeWidth={1.4} aria-hidden className="text-muted-foreground" />
                <div>
                  <h2 className="font-serif text-[clamp(26px,2.4vw,34px)] leading-[1.15] tracking-[-0.015em]">{service.title}</h2>
                  <p className="mt-3 max-w-[30em] text-[17px] leading-normal text-muted-foreground">{service.text}</p>
                </div>
                <ul className="mt-auto flex flex-wrap gap-2">
                  {service.items.map((item) => (
                    <li key={item} className="rounded-full bg-ink/6 px-3.5 py-1.5 text-[14px]">
                      {item}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <h2 className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">How we work</h2>
          <ul className="mt-8 grid grid-cols-3 gap-x-[clamp(24px,3vw,48px)] gap-y-10 max-md:grid-cols-1">
            {PRINCIPLES.map((principle) => (
              <li key={principle.title}>
                <h3 className="font-serif text-[clamp(22px,1.9vw,26px)] leading-[1.2] tracking-[-0.01em]">{principle.title}</h3>
                <p className="mt-3 text-[16px] leading-normal text-muted-foreground">{principle.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <StartCta />
      </main>
      <Footer />
    </>
  );
}
