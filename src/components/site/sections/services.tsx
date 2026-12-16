import { HugeiconsIcon } from "@hugeicons/react";
import { TYPE } from "@/lib/project-meta";
import { TYPE_DETAILS } from "@/lib/project-types";
import { SectionIntro } from "@/components/site/section-intro";

const SERVICES = [
  { type: "WEBSITE", items: ["Company sites", "Portfolios", "Contact forms", "Booking calendars", "Self-hosted CMS"] },
  { type: "SHOP", items: ["Products and services", "Downloads", "Vouchers", "Checkout"] },
  { type: "PLATFORM", items: ["Courses", "Client portals", "Dashboards", "Internal tools"] },
  { type: "AUTOMATION", items: ["AI integration", "Forms into PDFs", "Connected tools", "Less manual work"] },
] as const;

const PRINCIPLES = [
  {
    title: "Small and direct",
    text: "You work with the people who design and build your project. No account managers in between.",
  },
  {
    title: "Built to last",
    text: "Clean code, sensible tools and documentation, so your software doesn’t become a problem in two years.",
  },
  {
    title: "Open the whole way",
    text: "Progress, decisions and invoices live in your client portal. You always know where things stand.",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-(--head)">
      <SectionIntro eyebrow="What we do" title="Four kinds of work.">
        Websites, online shops, platforms and AI tools, each built around how you work, not around a template.
      </SectionIntro>

      <div className="px-edge pb-[clamp(72px,9vw,128px)]">
        <ul className="grid grid-cols-2 gap-[clamp(12px,1.4vw,20px)] max-md:grid-cols-1">
          {SERVICES.map((service) => (
            <li key={service.type} className="flex flex-col gap-8 surface-card p-[clamp(28px,3.3vw,48px)]">
              <HugeiconsIcon icon={TYPE_DETAILS[service.type].icon} size={30} strokeWidth={1.4} aria-hidden className="text-muted-foreground" />
              <div>
                <h3 className="font-serif text-[clamp(26px,2.4vw,34px)] leading-[1.15] tracking-[-0.015em]">{TYPE[service.type]}</h3>
                <p className="mt-3 max-w-[30em] text-[17px] leading-normal text-muted-foreground">{TYPE_DETAILS[service.type].description}</p>
              </div>
              <ul className="mt-auto flex flex-wrap gap-2">
                {service.items.map((item) => (
                  <li key={item} className="rounded-full px-3 py-1 text-[13px] text-muted-foreground shadow-[inset_0_0_0_1px_var(--hair)]">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className="px-edge pb-[clamp(72px,9vw,128px)]">
        <h3 className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">How we work</h3>
        <ul className="mt-8 grid grid-cols-3 gap-x-[clamp(24px,3vw,48px)] gap-y-10 max-md:grid-cols-1">
          {PRINCIPLES.map((principle) => (
            <li key={principle.title}>
              <h4 className="font-serif text-[clamp(22px,1.9vw,26px)] leading-[1.2] tracking-[-0.01em]">{principle.title}</h4>
              <p className="mt-3 text-[16px] leading-normal text-muted-foreground">{principle.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
