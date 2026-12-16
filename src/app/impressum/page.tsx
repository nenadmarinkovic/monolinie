import type { Metadata } from "next";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export const metadata: Metadata = {
  title: "Impressum · Monolinie",
};

const DETAILS = [
  { label: "Owner", lines: ["[Full legal name]"] },
  { label: "Address", lines: ["[Street and number]", "[Postcode and city]", "[Country]"] },
  { label: "Email", lines: ["hello@monolinie.com"], href: "mailto:hello@monolinie.com" },
  { label: "Business", lines: ["Design and development of websites, web applications and digital products"] },
  { label: "VAT ID", lines: ["[VAT ID]"] },
  { label: "Trade authority", lines: ["[Authority]"] },
  { label: "Chamber", lines: ["[Chamber membership]"] },
];

export default function ImpressumPage() {
  return (
    <>
      <Header />
      <main className="px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(64px,8.3vw,120px)]">
        <h1 className="font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
          Impressum
        </h1>
        <dl className="mt-14 grid max-w-200 grid-cols-[minmax(140px,1fr)_3fr] gap-x-8 text-[16px] leading-normal max-sm:mt-10 max-sm:grid-cols-1">
          {DETAILS.map(({ label, lines, href }) => (
            <div key={label} className="col-span-full grid grid-cols-subgrid border-t border-hair py-5 max-sm:gap-1">
              <dt className="text-muted-foreground">{label}</dt>
              <dd>
                {href ? (
                  <a href={href} className="underline decoration-hair underline-offset-4 transition-colors hover:decoration-ink">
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
