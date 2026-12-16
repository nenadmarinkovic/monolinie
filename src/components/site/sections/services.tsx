import { HugeiconsIcon } from "@hugeicons/react";
import { TYPE } from "@/lib/project-meta";
import { TYPE_DETAILS } from "@/lib/project-types";
import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, BODY, GRID, INDEX, ITEM, MAIN, TITLE, index } from "@/components/site/styles";

const SERVICES = [
  { type: "WEBSITE", items: ["Company sites", "Portfolios", "Contact forms", "Booking calendars", "Self-hosted CMS"] },
  { type: "SHOP", items: ["Products and services", "Downloads", "Vouchers", "Checkout"] },
  { type: "PLATFORM", items: ["Courses", "Client portals", "Dashboards", "Internal tools"] },
  { type: "AUTOMATION", items: ["AI integration", "Forms into PDFs", "Connected tools", "Less manual work"] },
] as const;

const PRINCIPLES = [
  {
    title: "Always a live preview",
    text: "Your project gets its own address, like your-\u2060project.monolinie.com. Open it any time, see the latest version and comment on it.",
  },
  {
    title: "Small and direct",
    text: "You work directly with the person who designs and builds your project. No account managers in between.",
  },
  {
    title: "Built to last",
    text: "Clean code, sensible tools and documentation, so your software doesn’t become a problem in two years.",
  },
  {
    title: "Open the whole way",
    text: "Progress, decisions and invoices live in your client portal. You always know where things stand.",
  },
  {
    title: "Hosted in the European Union",
    text: "Your software runs on Hetzner cloud servers in Germany or Finland. Prefer to host it elsewhere? That works too.",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="scroll-mt-(--head)">
      <SectionIntro eyebrow="Services" title="Four kinds of work.">
        Websites, online shops, platforms and AI tools, each built around how you work, not around a template.
      </SectionIntro>

      <div className={BLOCK}>
        <ul className="grid grid-cols-2 gap-[clamp(12px,1.4vw,20px)] max-md:grid-cols-1">
          {SERVICES.map((service) => (
            <li key={service.type} className="flex flex-col gap-8 surface-card p-[clamp(28px,3.3vw,48px)]">
              <HugeiconsIcon icon={TYPE_DETAILS[service.type].icon} size={28} strokeWidth={1.4} aria-hidden className="text-muted-foreground" />
              <div>
                <h3 className={TITLE}>{TYPE[service.type]}</h3>
                <p className={`mt-3 max-w-[30em] ${BODY}`}>{TYPE_DETAILS[service.type].description}</p>
              </div>
              <ul className="mt-auto flex flex-wrap gap-2">
                {service.items.map((item) => (
                  <li key={item} className="rounded-full bg-ink/6 px-3 py-1 text-[13px] text-muted-foreground">
                    {item}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      <div className={`${BLOCK} ${GRID} gap-y-8`}>
        <h3 className={`${ASIDE} ${TITLE}`}>Working together</h3>
        <ol className={`${MAIN} flex flex-col gap-8`}>
          {PRINCIPLES.map((principle, n) => (
            <li key={principle.title} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 max-sm:grid-cols-1">
              <span className={`${INDEX} pt-1.5 max-sm:hidden`}>{index(n)}</span>
              <div>
                <h4 className={ITEM}>{principle.title}</h4>
                <p className={`mt-2 max-w-[34em] ${BODY}`}>{principle.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
