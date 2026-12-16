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
      intro="Monolinie collects as little as possible: only what is needed to discuss a project, run the client portal and send invoices. No analytics, no advertising, no tracking."
    >
      <LegalSection title="Who is responsible">
        <p>
          Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city}, {STUDIO.country}. For anything about your
          data, write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>

      <LegalSection title="Project briefs">
        <p>
          When you send a brief on <Link href="/start">Start a project</Link>, your name, email, company (if given) and project details
          are stored. Your IP address is also stored to stop the form being misused.
        </p>
        <p>
          This is used to reply to you and prepare a proposal (Art. 6(1)(b) GDPR, steps before a contract). The IP address is kept for
          the legitimate interest of preventing abuse (Art. 6(1)(f) GDPR). Briefs that are never confirmed are deleted after 7 days.
        </p>
      </LegalSection>

      <LegalSection title="Client portal">
        <p>
          If you confirm a brief or an account is set up for you, the portal stores your name, email, company, password (only as a secure
          hash), language and time zone, and everything added to your projects: briefs, progress, comments, requests and invoices.
        </p>
        <p>
          This is needed to work with you and to provide the portal (Art. 6(1)(b) GDPR). You can delete your account in Settings unless it
          has projects or invoices that have to be kept.
        </p>
      </LegalSection>

      <LegalSection title="Signing in">
        <p>
          When you sign in, a session is stored with your IP address and browser, so you can see and end your sessions in Settings. If you
          use a sign-in link, it is emailed to you. If you turn on two-factor authentication, its secret and backup codes are stored in
          encrypted form.
        </p>
        <p>
          If you sign in with Google or Microsoft, that provider shares your name, email address and profile picture. Your
          password is never shared, and nothing is posted on your behalf.
        </p>
      </LegalSection>

      <LegalSection title="Cookies and storage">
        <p>Only what the site needs to work is stored. That’s why there is no cookie banner.</p>
        <ul>
          <li>Sign-in cookies keep you signed in to the portal.</li>
          <li>A short-lived cookie (30 minutes) links a confirmed brief to the account you create.</li>
          <li>A two-factor cookie remembers a trusted device for 30 days, if you choose that.</li>
          <li>A cookie remembers whether the portal sidebar is open.</li>
          <li>Your light or dark theme is saved in your browser’s local storage.</li>
        </ul>
      </LegalSection>

      <LegalSection title="Who else processes data">
        <p>A small number of services process data for Monolinie, under data processing agreements:</p>
        <ul>
          <li>Hetzner Online GmbH, based in Germany, which hosts this website, the portal and the database.</li>
          <li>Brevo, based in France, which sends emails.</li>
          <li>Google and Microsoft, only if you choose to sign in with them.</li>
        </ul>
        <p>
          Google and Microsoft may process data in the United States. Both are certified under the EU-US Data Privacy Framework. Your
          data is not sold or shared with anyone else.
        </p>
      </LegalSection>

      <LegalSection title="How long data is kept">
        <p>
          Account and project data is kept for as long as the collaboration lasts and your account exists. Invoices and the records behind them
          are kept for 7 years, as Austrian tax law requires (§ 132 BAO, Art. 6(1)(c) GDPR). Unconfirmed briefs are deleted after 7
          days.
        </p>
      </LegalSection>

      <LegalSection title="Your rights">
        <p>
          You can ask for a copy of your data, to correct or delete it, to restrict or object to how it is used, and to receive it in a
          portable format. Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> to get a reply within a month.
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
        <p>If the way data is handled changes, this page and the date at the top are updated.</p>
      </LegalSection>
    </LegalPage>
  );
}
