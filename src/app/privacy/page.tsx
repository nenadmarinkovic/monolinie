import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, STUDIO } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Privacy · Monolinie",
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy"
      updated="16 December 2026"
      intro="We collect as little as we can: what we need to talk to you about a project, run the client portal and send invoices. No analytics, no advertising, no tracking."
    >
      <LegalSection title="Who is responsible">
        <p>
          Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city}, {STUDIO.country}. For anything about your
          data, write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Project briefs">
        <p>
          When you send a brief on <Link href="/start">Start a project</Link>, we store your name, email, company (if given) and what you
          tell us about the project. We also store your IP address to stop the form being misused.
        </p>
        <p>
          We use this to reply to you and prepare a proposal (Art. 6(1)(b) GDPR, steps before a contract). The IP address is kept for
          our legitimate interest in preventing abuse (Art. 6(1)(f) GDPR). Briefs that are never confirmed are deleted after 7 days.
        </p>
      </LegalSection>

      <LegalSection title="Client portal">
        <p>
          If you confirm a brief or we set up an account for you, we store your name, email, company, password (only as a secure hash),
          language and time zone, and everything you and the studio add to your projects: briefs, progress, comments, requests and
          invoices.
        </p>
        <p>
          We need this to work with you and to provide the portal (Art. 6(1)(b) GDPR). You can delete your account in Settings unless it
          has projects or invoices we have to keep.
        </p>
      </LegalSection>

      <LegalSection title="Signing in">
        <p>
          When you sign in, we keep a session with your IP address and browser, so you can see and end your sessions in Settings. If you
          use a sign-in link, we email it to you. If you turn on two-factor authentication, we store its secret and backup codes in
          encrypted form.
        </p>
        <p>
          If you sign in with Google or Microsoft, that provider tells us your name, email address and profile picture. We don’t receive
          your password there, and we don’t post anything on your behalf.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and storage">
        <p>We only use what the site needs to work. That’s why there is no cookie banner.</p>
        <ul>
          <li>Sign-in cookies keep you signed in to the portal.</li>
          <li>A short-lived cookie (30 minutes) links a confirmed brief to the account you create.</li>
          <li>A two-factor cookie remembers a trusted device for 30 days, if you choose that.</li>
          <li>A cookie remembers whether the portal sidebar is open.</li>
          <li>Your light or dark theme is saved in your browser’s local storage.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Who else processes data">
        <p>We use a small number of services that process data on our behalf, under data processing agreements:</p>
        <ul>
          <li>Hetzner Online GmbH, based in Germany, which hosts this website, the portal and the database.</li>
          <li>Brevo, based in France, which sends our emails.</li>
          <li>Google and Microsoft, only if you choose to sign in with them.</li>
        </ul>
        <p>
          Google and Microsoft may process data in the United States. Both are certified under the EU-US Data Privacy Framework. We
          don’t sell or share your data with anyone else.
        </p>
      </LegalSection>

      <LegalSection title="How long we keep it">
        <p>
          We keep account and project data for as long as we work together and your account exists. Invoices and the records behind them
          are kept for 7 years, as Austrian tax law requires (§ 132 BAO, Art. 6(1)(c) GDPR). Unconfirmed briefs are deleted after 7
          days.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          You can ask us for a copy of your data, to correct or delete it, to restrict or object to how we use it, and to receive it in a
          portable format. Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we’ll reply within a month.
        </p>
        <p>
          You can also complain to the Austrian Data Protection Authority (Datenschutzbehörde), Barichgasse 40–42, 1030 Wien,{" "}
          <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer">
            dsb.gv.at
          </a>
          .
        </p>
      </LegalSection>

      <LegalSection title="Changes">
        <p>If we change how we handle data, we update this page and the date at the top.</p>
      </LegalSection>
    </LegalPage>
  );
}
