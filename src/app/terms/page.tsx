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
      intro="The general terms for working with Monolinie. Anything we agree in a proposal or contract takes priority over these."
    >
      <LegalSection title="Who these terms are for">
        <p>
          These terms apply to all work Monolinie, {STUDIO.owner}, {STUDIO.street}, {STUDIO.postcode} {STUDIO.city}, does for
          businesses: design, development and care of websites, web applications and digital products. They don’t apply to consumers.
        </p>
      </LegalSection>

      <LegalSection title="Proposals and contracts">
        <p>
          A brief is not an order. We reply with a proposal that sets out scope, milestones, timeline and price. A proposal is valid for
          30 days. The contract starts when you accept it in writing, by email or in the client portal.
        </p>
      </LegalSection>

      <LegalSection title="Working together">
        <p>
          You give us the content, access and feedback we need, on time. If something you provide is late, the timeline moves with it.
          Changes to the agreed scope are welcome; we estimate them first and only start once you approve.
        </p>
      </LegalSection>

      <LegalSection title="Acceptance">
        <p>
          We hand over each milestone for review. Please check it within 10 working days and tell us about anything that doesn’t match
          what we agreed. If we hear nothing, or the work goes live, the milestone counts as accepted.
        </p>
      </LegalSection>

      <LegalSection title="Prices and payment">
        <p>
          Prices are in euros and exclude VAT. Unless the proposal says otherwise, we invoice 30% when the project starts and the rest
          by milestone. Invoices are due within 14 days. Care plans are billed monthly in advance.
        </p>
      </LegalSection>

      <LegalSection title="Rights to the work">
        <p>
          Once an invoice is paid in full, you receive the right to use the work delivered under it, without limits of time or place.
          Open-source components keep their own licences. We may show the finished work in our portfolio unless you ask us not to.
        </p>
      </LegalSection>

      <LegalSection title="Warranty and liability">
        <p>
          If something we delivered doesn’t work as agreed, tell us within 6 months of acceptance and we’ll fix it. We are liable for
          damage caused intentionally or through gross negligence. Liability for slight negligence, lost profit and indirect damage is
          excluded, except for personal injury.
        </p>
      </LegalSection>

      <LegalSection title="Confidentiality">
        <p>We keep everything you share with us confidential, during and after the project, and expect the same from you.</p>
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
