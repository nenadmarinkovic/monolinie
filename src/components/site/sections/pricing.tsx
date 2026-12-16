import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";
import { Add01Icon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, BODY, GRID, INDEX, ITEM, MAIN, TITLE, index } from "@/components/site/styles";
import { TYPE } from "@/lib/project-meta";

const PLANS = [
  {
    name: TYPE.WEBSITE,
    price: "€4,800",
    text: "A custom site for your business or studio, with a CMS you can update yourself.",
    features: ["Design and development", "Up to 8 page types", "Self-hosted CMS", "Contact form or booking calendar", "Hosting setup and launch"],
  },
  {
    name: TYPE.PLATFORM,
    price: "€15,000",
    text: "Software your customers or your team log in to, built around how you work.",
    features: ["Discovery and prototype", "Accounts and sign-in", "Payments and subscriptions", "Admin dashboard", "Launch and training"],
  },
  {
    name: TYPE.AUTOMATION,
    price: "€3,500",
    text: "AI built into how your business works, so your team spends less time on manual work.",
    features: ["Review of your workflow", "AI assistant or integration", "Connected tools", "Forms into documents", "Setup and training"],
  },
];

const QUESTIONS = [
  {
    q: "Why “from”?",
    a: "Every project is different. After your brief you get a fixed price for the agreed scope, so you know the total before anything starts.",
  },
  {
    q: "How do payments work?",
    a: "30% when the project starts, the rest by milestone. Invoices are due within 14 days and you’ll find all of them in your client portal.",
  },
  {
    q: "What if the scope changes?",
    a: "That’s normal. The change is estimated first, and work only starts once you approve the new price.",
  },
  {
    q: "Who owns what you build?",
    a: "You do. The code, the content and the accounts are yours, and you can host it anywhere you like.",
  },
];

export function PricingSection() {
  return (
    <section id="pricing" className="scroll-mt-(--head)">
      <SectionIntro eyebrow="Pricing" title="Clear prices, agreed before work starts.">
        After your brief you get a fixed price for exactly what you need. All prices exclude VAT.
      </SectionIntro>

      <div className={BLOCK}>
        <ul className="grid grid-cols-3 gap-[clamp(12px,1.4vw,20px)] max-lg:grid-cols-1">
          {PLANS.map((plan) => {
            return (
              <li
                key={plan.name}
                className="row-span-4 grid grid-rows-subgrid gap-y-0 p-[clamp(28px,3.1vw,48px)] surface-card"
              >
                <div>
                  <h3 className="font-serif text-[clamp(24px,1.9vw,28px)] leading-[1.2] tracking-[-0.015em]">{plan.name}</h3>
                  <p className="mt-3 max-w-[30em] text-[16px] leading-relaxed text-pretty text-muted-foreground">{plan.text}</p>
                </div>
                <p className="mt-[clamp(36px,3.6vw,56px)]">
                  <span className="block text-[14px] text-muted-foreground">One-off, from</span>
                  <span className="mt-3 block font-serif text-[clamp(44px,4vw,60px)] leading-none tracking-[-0.03em] tabular-nums">{plan.price}</span>
                </p>
                <ul className="mt-[clamp(32px,3.2vw,48px)] flex flex-col gap-3.5 border-t border-hair pt-[clamp(28px,2.6vw,36px)] text-[16px] leading-normal">
                  {plan.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <Link
                  href="/start"
                  className="group/plan mt-[clamp(36px,3.4vw,52px)] inline-flex h-13 items-center justify-between gap-2 self-end rounded-full bg-ink/5 pr-5 pl-6 text-[16px] font-medium transition-[scale,background-color,color] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] outline-none hover:bg-ink hover:text-ground focus-visible:ring-3 focus-visible:ring-ink/25 active:scale-98 motion-reduce:transition-none"
                >
                  Get a fixed price
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    size={20}
                    strokeWidth={1.6}
                    aria-hidden
                    className="transition-transform duration-300 group-hover/plan:translate-x-0.5 motion-reduce:transition-none"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={BLOCK}>
        <div className={`${GRID} gap-y-8`}>
          <h3 className={`${ASIDE} ${TITLE}`}>Questions</h3>
          <div className={`${MAIN} -mt-3 flex flex-col`}>
            {QUESTIONS.map((item, n) => (
              <details
                key={item.q}
                name="faq"
                open={n === 0}
                className="group/faq [interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-hidden details-content:transition-[height,content-visibility] details-content:duration-400 details-content:ease-[cubic-bezier(.2,.8,.2,1)] details-content:[transition-behavior:allow-discrete] open:details-content:h-auto motion-reduce:details-content:transition-none"
              >
                <summary className="grid cursor-pointer list-none grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-4 rounded-lg py-3 outline-none focus-visible:ring-3 focus-visible:ring-ink/25 [&::-webkit-details-marker]:hidden max-sm:grid-cols-[minmax(0,1fr)_auto]">
                  <span className={`${INDEX} max-sm:hidden`}>{index(n)}</span>
                  <span className={`${ITEM} text-muted-foreground transition-colors duration-300 group-hover/faq:text-ink group-open/faq:text-ink`}>
                    {item.q}
                  </span>
                  <span className="grid size-9 place-items-center rounded-full bg-ink/6 transition-[background-color,rotate] duration-400 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/faq:bg-ink/10 group-open/faq:rotate-45 motion-reduce:transition-none">
                    <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.8} aria-hidden />
                  </span>
                </summary>
                <p className={`max-w-[34em] pt-1 pb-6 pl-14 max-sm:pl-0 ${BODY}`}>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
