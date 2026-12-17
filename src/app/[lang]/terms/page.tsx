import type { Metadata } from "next";
import { TermsDe } from "@/components/legal/terms-de";
import { TermsEn } from "@/components/legal/terms-en";
import { LegalPage } from "@/components/legal-page";
import { text } from "@/lib/i18n";
import { getLang, siteMetadata } from "@/lib/lang";
import { LEGAL } from "@/text/legal";

const PAGE = text(
  {
    updated: "16 December 2026",
    intro:
      "The general terms for working with Monolinie. Anything agreed in a proposal or contract takes priority over these.",
  },
  {
    updated: "16. Dezember 2026",
    intro:
      "Die allgemeinen Bedingungen für die Zusammenarbeit mit Monolinie. Was in einem Angebot oder Vertrag vereinbart ist, hat Vorrang.",
  },
);

export function generateMetadata(): Promise<Metadata> {
  return siteMetadata("/terms", {
    en: { title: `${LEGAL.en.termsTitle} · Monolinie`, description: PAGE.en.intro },
    de: { title: `${LEGAL.de.termsTitle} · Monolinie`, description: PAGE.de.intro },
  });
}

export default async function TermsPage() {
  const lang = await getLang();

  return (
    <LegalPage title={LEGAL[lang].termsTitle} updated={PAGE[lang].updated} intro={PAGE[lang].intro}>
      {lang === "de" ? <TermsDe /> : <TermsEn />}
    </LegalPage>
  );
}
