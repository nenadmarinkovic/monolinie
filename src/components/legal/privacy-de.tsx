import Link from "next/link";
import { LegalSection } from "@/components/legal-page";
import { sitePath } from "@/lib/i18n";
import { CONTACT_EMAIL, STUDIO } from "@/lib/nav";

export function PrivacyDe() {
  return (
    <>
      <LegalSection title="Wer verantwortlich ist">
        <p>
          Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city}, {STUDIO.country.de}. Bei allen Fragen zu Ihren
          Daten schreiben Sie an <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Projektbriefings">
        <p>
          Wenn Sie über <Link href={sitePath("de", "/start")}>Projekt starten</Link> ein Briefing senden, werden Ihr Name, Ihre
          E-Mail-Adresse, Ihre Firma (falls angegeben) und die Projektdaten gespeichert. Auch Ihre IP-Adresse wird gespeichert, um
          Missbrauch des Formulars zu verhindern.
        </p>
        <p>
          Diese Daten dienen dazu, Ihnen zu antworten und ein Angebot zu erstellen (Art. 6 Abs. 1 lit. b DSGVO, vorvertragliche
          Maßnahmen). Die IP-Adresse wird aufgrund des berechtigten Interesses gespeichert, Missbrauch zu verhindern (Art. 6 Abs. 1
          lit. f DSGVO). Briefings, die nicht bestätigt werden, werden nach 7 Tagen gelöscht.
        </p>
      </LegalSection>

      <LegalSection title="Kundenportal">
        <p>
          Wenn Sie ein Briefing bestätigen oder ein Konto für Sie eingerichtet wird, speichert das Portal Ihren Namen, Ihre
          E-Mail-Adresse, Ihre Firma, Ihr Passwort (nur als sicheren Hash), Sprache und Zeitzone sowie alles, was zu Ihren Projekten
          hinzugefügt wird: Briefings, Fortschritt, Nachrichten, Dateien, Anliegen und Rechnungen.
        </p>
        <p>
          Das ist für die Zusammenarbeit und den Betrieb des Portals erforderlich (Art. 6 Abs. 1 lit. b DSGVO). Sie können Ihr Konto in
          den Einstellungen löschen, sofern dazu keine Projekte oder Rechnungen gehören, die aufbewahrt werden müssen.
        </p>
      </LegalSection>

      <LegalSection title="Anmeldung">
        <p>
          Bei der Anmeldung wird eine Sitzung mit Ihrer IP-Adresse und Ihrem Browser gespeichert, damit Sie Ihre Sitzungen in den
          Einstellungen sehen und beenden können. Wenn Sie einen Anmeldelink verwenden, erhalten Sie ihn per E-Mail. Wenn Sie die
          Zwei-Faktor-Authentifizierung einschalten, werden der geheime Schlüssel und die Backup-Codes verschlüsselt gespeichert.
        </p>
        <p>
          Wenn Sie sich mit Google oder Microsoft anmelden, übermittelt der Anbieter Ihren Namen, Ihre E-Mail-Adresse und Ihr Profilbild.
          Ihr Passwort wird nie weitergegeben, und in Ihrem Namen wird nichts veröffentlicht.
        </p>
      </LegalSection>

      <LegalSection title="Cookies und Speicherung">
        <p>Gespeichert wird nur, was die Website zum Funktionieren braucht. Deshalb gibt es kein Cookie-Banner.</p>
        <ul>
          <li>Anmelde-Cookies halten Sie im Portal angemeldet.</li>
          <li>Ein kurzlebiges Cookie (30 Minuten) verknüpft ein bestätigtes Briefing mit dem Konto, das Sie erstellen.</li>
          <li>Ein Zwei-Faktor-Cookie merkt sich ein vertrauenswürdiges Gerät 30 Tage lang, wenn Sie das möchten.</li>
          <li>Ein Sprach-Cookie merkt sich, ob Sie die Website auf Deutsch oder Englisch lesen.</li>
          <li>Das helle oder dunkle Design wird im lokalen Speicher Ihres Browsers gespeichert.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Wer sonst Daten verarbeitet">
        <p>Einige wenige Dienste verarbeiten Daten im Auftrag von Monolinie, auf Grundlage von Auftragsverarbeitungsverträgen:</p>
        <ul>
          <li>Hetzner Online GmbH mit Sitz in Deutschland, für das Hosting dieser Website, des Portals, der Datenbank und hochgeladener Dateien.</li>
          <li>Brevo mit Sitz in Frankreich, für den Versand von E-Mails.</li>
          <li>Google und Microsoft, nur wenn Sie sich damit anmelden.</li>
        </ul>
        <p>
          Google und Microsoft können Daten in den USA verarbeiten. Beide sind nach dem EU-US Data Privacy Framework zertifiziert. Ihre
          Daten werden weder verkauft noch an andere weitergegeben.
        </p>
      </LegalSection>

      <LegalSection title="Wie lange Daten aufbewahrt werden">
        <p>
          Konto- und Projektdaten werden aufbewahrt, solange die Zusammenarbeit dauert und Ihr Konto besteht. Rechnungen und die
          zugehörigen Unterlagen werden 7 Jahre aufbewahrt, wie es das österreichische Steuerrecht verlangt (§ 132 BAO, Art. 6 Abs. 1
          lit. c DSGVO). Unbestätigte Briefings werden nach 7 Tagen gelöscht.
        </p>
      </LegalSection>

      <LegalSection title="Ihre Rechte">
        <p>
          Sie können eine Kopie Ihrer Daten verlangen, sie berichtigen oder löschen lassen, ihre Verarbeitung einschränken lassen oder ihr
          widersprechen und Ihre Daten in einem übertragbaren Format erhalten. Schreiben Sie dazu an{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Sie erhalten innerhalb eines Monats eine Antwort.
        </p>
        <p>
          Außerdem können Sie sich bei der österreichischen Datenschutzbehörde beschweren, Barichgasse 40–42, 1030 Wien,{" "}
          <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer">
            dsb.gv.at
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Änderungen">
        <p>Wenn sich der Umgang mit Daten ändert, werden diese Seite und das Datum oben aktualisiert.</p>
      </LegalSection>
    </>
  );
}
