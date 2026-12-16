import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageIntro } from "@/components/site/page-intro";
import { StartCta } from "@/components/site/start-cta";
import { CONTACT_EMAIL, PHONE_HREF, SOCIAL_LINKS, STUDIO } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Contact · Monolinie",
  description: "Email, call or visit Monolinie in Vienna.",
};

const big = "font-serif text-[clamp(26px,2.6vw,38px)] leading-[1.2] tracking-[-0.015em]";
const label = "text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase";

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <PageIntro eyebrow="Contact" title="Let’s talk.">
          Questions, an idea, or just curious what something would cost? We usually reply within one working day.
        </PageIntro>

        <section className="px-edge pb-[clamp(72px,9vw,128px)]">
          <div className="grid grid-cols-2 gap-x-[clamp(24px,3vw,48px)] gap-y-12 max-md:grid-cols-1">
            <div>
              <p className={label}>Email</p>
              <a href={`mailto:${CONTACT_EMAIL}`} className={`${big} mt-3 block transition-colors hover:text-muted-foreground`}>
                {CONTACT_EMAIL}
              </a>
            </div>
            <div>
              <p className={label}>Phone</p>
              <a href={PHONE_HREF} className={`${big} mt-3 block transition-colors hover:text-muted-foreground`}>
                {STUDIO.phone}
              </a>
              <p className="mt-2 text-[15px] text-muted-foreground">Monday to Friday, 9:00–17:00</p>
            </div>
            <div>
              <p className={label}>Studio</p>
              <address className={`${big} mt-3 not-italic`}>
                {STUDIO.street}
                <br />
                {STUDIO.postcode} {STUDIO.city}
              </address>
              <p className="mt-2 text-[15px] text-muted-foreground">Visits by appointment.</p>
            </div>
            <div>
              <p className={label}>Elsewhere</p>
              <ul className="mt-3 flex flex-col">
                {SOCIAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${big} transition-colors hover:text-muted-foreground`}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <StartCta title="Already know what you need?" text="Skip the back and forth and send a brief." />
      </main>
      <Footer />
    </>
  );
}
