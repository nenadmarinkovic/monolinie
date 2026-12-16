import { CONTACT_EMAIL, PHONE_HREF, STUDIO } from "@/lib/nav";
import { SectionIntro } from "@/components/site/section-intro";
import { ASIDE, BLOCK, GRID, ITEM, LABEL } from "@/components/site/styles";


export function ContactSection() {
  return (
    <section id="contact" className="scroll-mt-(--head)">
      <SectionIntro eyebrow="Contact" title="Get in touch.">
        Questions, an idea, or curious what something would cost? Replies usually take less than one working day.
      </SectionIntro>

      <div className={BLOCK}>
        <div className={`${GRID} gap-y-10`}>
          <div className={ASIDE}>
            <p className={LABEL}>Email</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${ITEM} mt-3 block transition-colors hover:text-muted-foreground`}>
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="col-span-3 col-start-6 max-lg:col-span-6 max-md:col-span-full max-md:col-start-1">
            <p className={LABEL}>Phone</p>
            <a href={PHONE_HREF} className={`${ITEM} mt-3 block transition-colors hover:text-muted-foreground`}>
              {STUDIO.phone}
            </a>
            <p className="mt-2 text-[15px] text-muted-foreground">Monday to Friday, 9:00–17:00</p>
          </div>
          <div className="col-span-3 col-start-10 max-lg:col-span-6 max-lg:col-start-1 max-md:col-span-full">
            <p className={LABEL}>Studio</p>
            <address className={`${ITEM} mt-3 not-italic`}>
              {STUDIO.street}
              <br />
              {STUDIO.postcode} {STUDIO.city}
            </address>
            <p className="mt-2 text-[15px] text-muted-foreground">Visits by appointment.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
