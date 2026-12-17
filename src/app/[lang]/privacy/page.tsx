import type { Metadata } from "next";
import { PrivacyDe } from "@/components/legal/privacy-de";
import { PrivacyEn } from "@/components/legal/privacy-en";
import { LegalPage } from "@/components/legal-page";
import { text } from "@/lib/i18n";
import { getLang, siteMetadata } from "@/lib/lang";
import { LEGAL } from "@/text/legal";

const PAGE = text(
  {
    updated: "17 December 2026",
    intro:
      "Monolinie collects as little as possible: only what is needed to discuss a project, run the client portal and send invoices. No analytics, no advertising, no tracking.",
  },
  {
    updated: "17. Dezember 2026",
    intro:
      "Monolinie erhebt so wenig wie möglich: nur, was nötig ist, um ein Projekt zu besprechen, das Kundenportal zu betreiben und Rechnungen zu senden. Keine Analyse, keine Werbung, kein Tracking.",
  },
);

export function generateMetadata(): Promise<Metadata> {
  return siteMetadata("/privacy", {
    en: { title: `${LEGAL.en.privacyTitle} · Monolinie`, description: LEGAL.en.privacyDescription },
    de: { title: `${LEGAL.de.privacyTitle} · Monolinie`, description: LEGAL.de.privacyDescription },
  });
}

export default async function PrivacyPage() {
  const lang = await getLang();

  return (
    <LegalPage title={LEGAL[lang].privacyTitle} updated={PAGE[lang].updated} intro={PAGE[lang].intro}>
      {lang === "de" ? <PrivacyDe /> : <PrivacyEn />}
    </LegalPage>
  );
}
