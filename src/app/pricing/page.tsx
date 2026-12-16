import type { Metadata } from "next";
import { HugeiconsIcon } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageIntro } from "@/components/site/page-intro";
import { StartCta } from "@/components/site/start-cta";

export const metadata: Metadata = {
  title: "Pricing · Monolinie",
  description: "Fixed prices, agreed before work starts. Typical ranges for websites, web applications and care plans.",
};

const PLANS = [
  {
    name: "Website",
    price: "from €4,800",
    note: "one-off",
    text: "A custom site for your business, studio or shop.",
    features: ["Design and development", "Up to 8 page types", "Content management", "Two languages", "Hosting setup and launch"],
  },
  {
    name: "Web application",
    price: "from €15,000",
    note: "one-off",
    text: "A tool or platform built around how your team works.",
    features: ["Discovery and prototype", "Design and development", "Accounts and permissions", "Integrations with your tools", "Launch and training"],
    featured: true,
  },
  {
    name: "Care",
    price: "€240",
    note: "per month",
    text: "Keep what we built fast, safe and up to date.",
    features: ["Updates and security patches", "Daily backups", "Uptime monitoring", "2 hours of changes a month", "Reply within one working day"],
  },
];

const QUESTIONS = [
  {
    q: "Why “from”?",
    a: "Every project is different. After your brief we send a fixed price for the agreed scope, so you know the total before anything starts.",
  },
  {
    q: "How do payments work?",
    a: "30% when the project starts, the rest by milestone. Invoices are due within 14 days and you’ll find all of them in your client portal.",
  },
  {
    q: "What if the scope changes?",
    a: "That’s normal. We estimate the change first, and only start once you approve the new price.",
  },
  {
    q: "Do I need a care plan?",
    a: "No. You own everything we build and can host it anywhere. A care plan is for when you’d rather not think about updates.",
  },
];

export default function PricingPage() {
  return (
    <>
      <Header />
      <main>
        <PageIntro eyebrow="Pricing" title="Clear prices, agreed before we start.">
          Typical starting points. After your brief you get a fixed price for exactly what you need. All prices exclude VAT.
        </PageIntro>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <ul className="grid grid-cols-3 gap-[clamp(12px,1.4vw,20px)] max-lg:grid-cols-1">
            {PLANS.map((plan) => (
              <li
                key={plan.name}
                className={`flex flex-col gap-8 rounded-[28px] p-[clamp(28px,3vw,40px)] ${plan.featured ? "bg-ink text-ground" : "bg-tile"}`}
              >
                <div>
                  <h2 className="text-[17px] font-medium">{plan.name}</h2>
                  <p className={`mt-1.5 text-[15px] ${plan.featured ? "text-ground/60" : "text-muted-foreground"}`}>{plan.text}</p>
                </div>
                <p className="flex items-baseline gap-2">
                  <span className="font-serif text-[clamp(34px,3.4vw,46px)] leading-none tracking-[-0.02em]">{plan.price}</span>
                  <span className={`text-[15px] ${plan.featured ? "text-ground/60" : "text-muted-foreground"}`}>{plan.note}</span>
                </p>
                <ul className="flex flex-col gap-3 text-[15px]">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={16}
                        strokeWidth={2}
                        aria-hidden
                        className={`mt-0.5 shrink-0 ${plan.featured ? "text-ground/60" : "text-muted-foreground"}`}
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <div className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-10 max-md:grid-cols-1">
            <h2 className="col-span-4 font-serif text-[clamp(28px,2.8vw,40px)] leading-[1.15] tracking-[-0.02em] max-md:col-span-full">
              Questions
            </h2>
            <dl className="col-span-7 col-start-6 flex flex-col gap-8 max-md:col-span-full">
              {QUESTIONS.map((item) => (
                <div key={item.q}>
                  <dt className="text-[18px] font-medium">{item.q}</dt>
                  <dd className="mt-2 text-[16px] leading-normal text-muted-foreground">{item.a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <StartCta title="Want a fixed price for your project?" text="Send a brief and we’ll reply with a proposal." />
      </main>
      <Footer />
    </>
  );
}
