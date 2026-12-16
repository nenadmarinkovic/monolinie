import type { Metadata } from "next";
import { LegalPage, LegalSection } from "@/components/legal-page";
import { CONTACT_EMAIL, STUDIO } from "@/lib/nav";

export const metadata: Metadata = {
  title: "Terms · Monolinie",
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms"
      updated="16 December 2026"
      intro="The general terms for working with Monolinie. Anything agreed in a proposal or contract takes priority over these."
    >
      <LegalSection title="Who these terms are for">
        <p>
          These terms apply to all work Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city}, does for
          businesses: design, development and care of websites, web applications and digital products. They don’t apply to consumers.
        </p>
      </LegalSection>

      <LegalSection title="Proposals and contracts">
        <p>
          A brief is not an order. The reply is a proposal that sets out scope, milestones, timeline and price. A proposal is valid for
          30 days. The contract starts when you accept it in writing, by email or in the client portal.
        </p>
      </LegalSection>

      <LegalSection title="Working together">
        <p>
          You provide the content, access and feedback needed, on time. If something you provide is late, the timeline moves with it.
          Changes to the agreed scope are welcome; they are estimated first and only start once you approve.
        </p>
      </LegalSection>

      <LegalSection title="Acceptance">
        <p>
          Each milestone is handed over for review. Please check it within 10 working days and report anything that doesn’t match
          what was agreed. If there is no feedback, or the work goes live, the milestone counts as accepted.
        </p>
      </LegalSection>

      <LegalSection title="Prices and payment">
        <p>
          Prices are in euros and exclude VAT. Unless the proposal says otherwise, 30% is invoiced when the project starts and the rest
          by milestone. Invoices are due within 14 days.
        </p>
        <p>
          A care plan is optional and covers updates, backups, monitoring and small improvements after launch. Care plans are billed
          monthly in advance.
        </p>
      </LegalSection>

      <LegalSection title="Rights to the work">
        <p>
          Once an invoice is paid in full, you receive the right to use the work delivered under it, without limits of time or place.
          Open-source components keep their own licences. Monolinie may show the finished work in its portfolio unless you object.
        </p>
      </LegalSection>

      <LegalSection title="Warranty and liability">
        <p>
          If something delivered doesn’t work as agreed, report it within 6 months of acceptance and it will be fixed. Monolinie is liable for
          damage caused intentionally or through gross negligence. Liability for slight negligence, lost profit and indirect damage is
          excluded, except for personal injury.
        </p>
      </LegalSection>

      <LegalSection title="Confidentiality">
        <p>Both sides keep everything they share confidential, during and after the project.</p>
      </LegalSection>

      <LegalSection title="Ending a contract">
        <p>
          Either side can end a contract in writing if the other seriously breaks it. You pay for the work done up to that point. Care
          plans can be cancelled with one month’s notice to the end of a month.
        </p>
      </LegalSection>

      <LegalSection title="Law and place of jurisdiction">
        <p>
          Austrian law applies, excluding its conflict-of-law rules and the UN Convention on Contracts for the International Sale of
          Goods. The courts in Vienna have jurisdiction.
        </p>
        <p>
          Questions about these terms? Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
