import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getLang, siteMetadata } from "@/lib/lang";
import { CONTACT_EMAIL, PHONE_HREF, STUDIO } from "@/lib/nav";
import { LEGAL } from "@/text/legal";

export function generateMetadata(): Promise<Metadata> {
  const title = "Impressum · Monolinie";
  return siteMetadata("/impressum", {
    en: { title, description: LEGAL.en.impressumDescription },
    de: { title, description: LEGAL.de.impressumDescription },
  });
}

export default async function ImpressumPage() {
  const lang = await getLang();
  const t = LEGAL[lang].impressum;
  const details = [
    { label: t.owner, lines: [STUDIO.owner] },
    { label: t.address, lines: [STUDIO.street, `${STUDIO.postcode} ${STUDIO.city}`, STUDIO.country[lang]] },
    { label: t.email, lines: [CONTACT_EMAIL], href: `mailto:${CONTACT_EMAIL}` },
    { label: t.phone, lines: [STUDIO.phone], href: PHONE_HREF },
    { label: t.business, lines: [t.businessText] },
    { label: t.vat, lines: [STUDIO.vatId] },
    { label: t.authority, lines: [STUDIO.authority] },
    { label: t.chamber, lines: [STUDIO.chamber] },
  ];

  return (
    <>
      <Header />
      <main className="px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(64px,8.3vw,120px)]">
        <h1 className="font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
          {LEGAL[lang].impressumTitle}
        </h1>
        <dl className="mt-12 grid max-w-200 grid-cols-[minmax(140px,1fr)_3fr] gap-x-8 text-[16px] leading-normal max-sm:mt-10 max-sm:grid-cols-1">
          {details.map(({ label, lines, href }) => (
            <div key={label} className="col-span-full grid grid-cols-subgrid py-3.5 max-sm:gap-1 max-sm:py-3">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>
                {href ? (
                  <a href={href} className="transition-colors hover:text-muted-foreground">
                    {lines[0]}
                  </a>
                ) : (
                  lines.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))
                )}
              </dd>
            </div>
          ))}
        </dl>
      </main>
      <Footer />
    </>
  );
}
