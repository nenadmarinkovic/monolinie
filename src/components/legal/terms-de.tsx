import { LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, STUDIO } from "@/lib/nav";

export function TermsDe() {
  return (
    <>
      <LegalSection title="Für wen diese AGB gelten">
        <p>
          Diese Bedingungen gelten für alle Leistungen, die Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city},
          für Unternehmen erbringt: Gestaltung, Entwicklung und Betreuung von Websites, Webanwendungen und digitalen Produkten. Sie gelten
          nicht für Verbraucher.
        </p>
      </LegalSection>

      <LegalSection title="Angebot und Vertrag">
        <p>
          Ein Briefing ist keine Bestellung. Als Antwort erhalten Sie ein Angebot mit Umfang, Meilensteinen, Zeitplan und Preis. Ein
          Angebot gilt 30 Tage. Der Vertrag kommt zustande, wenn Sie es schriftlich, per E-Mail oder im Kundenportal annehmen.
        </p>
      </LegalSection>

      <LegalSection title="Zusammenarbeit">
        <p>
          Sie stellen die nötigen Inhalte, Zugänge und Rückmeldungen rechtzeitig bereit. Verspätet sich etwas davon, verschiebt sich der
          Zeitplan entsprechend. Änderungen am vereinbarten Umfang sind willkommen. Sie werden zuerst geschätzt und beginnen erst, wenn Sie
          zustimmen.
        </p>
      </LegalSection>

      <LegalSection title="Abnahme">
        <p>
          Jeder Meilenstein wird Ihnen zur Prüfung übergeben. Bitte prüfen Sie ihn innerhalb von 10 Werktagen und melden Sie, was nicht der
          Vereinbarung entspricht. Erfolgt keine Rückmeldung oder geht die Arbeit online, gilt der Meilenstein als abgenommen.
        </p>
      </LegalSection>

      <LegalSection title="Preise und Zahlung">
        <p>
          Alle Preise sind in Euro und verstehen sich zuzüglich Umsatzsteuer. Sofern das Angebot nichts anderes vorsieht, werden 30 % zum
          Projektstart und der Rest nach Meilensteinen verrechnet. Rechnungen sind innerhalb von 14 Tagen fällig.
        </p>
        <p>
          Ein Betreuungsvertrag ist optional und umfasst Updates, Backups, Überwachung und kleine Verbesserungen nach dem Start. Er wird
          monatlich im Voraus verrechnet.
        </p>
      </LegalSection>

      <LegalSection title="Rechte am Ergebnis">
        <p>
          Sobald eine Rechnung vollständig bezahlt ist, erhalten Sie das zeitlich und räumlich unbeschränkte Recht, die damit verrechnete
          Arbeit zu nutzen. Für Open-Source-Komponenten gelten deren eigene Lizenzen. Monolinie darf die fertige Arbeit im Portfolio zeigen,
          sofern Sie nicht widersprechen.
        </p>
      </LegalSection>

      <LegalSection title="Gewährleistung und Haftung">
        <p>
          Funktioniert etwas nicht wie vereinbart, melden Sie es innerhalb von 6 Monaten nach der Abnahme, und es wird behoben. Monolinie
          haftet für Schäden, die vorsätzlich oder grob fahrlässig verursacht wurden. Die Haftung für leichte Fahrlässigkeit, entgangenen
          Gewinn und mittelbare Schäden ist ausgeschlossen, ausgenommen Personenschäden.
        </p>
      </LegalSection>

      <LegalSection title="Vertraulichkeit">
        <p>Beide Seiten behandeln alles, was sie austauschen, vertraulich, während des Projekts und danach.</p>
      </LegalSection>

      <LegalSection title="Vertragsende">
        <p>
          Jede Seite kann einen Vertrag schriftlich beenden, wenn die andere ihn schwerwiegend verletzt. Sie bezahlen die bis dahin
          geleistete Arbeit. Betreuungsverträge können mit einer Frist von einem Monat zum Monatsende gekündigt werden.
        </p>
      </LegalSection>

      <LegalSection title="Recht und Gerichtsstand">
        <p>
          Es gilt österreichisches Recht unter Ausschluss der Verweisungsnormen und des UN-Kaufrechts. Gerichtsstand ist Wien.
        </p>
        <p>
          Fragen zu diesen AGB? Schreiben Sie an <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </>
  );
}
