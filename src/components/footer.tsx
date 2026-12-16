import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/logo";
import { CONTACT_EMAIL, NAV_LINKS, PHONE_HREF, SOCIAL_LINKS, STUDIO } from "@/lib/nav";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const COLUMNS = [
  { title: "Studio", links: NAV_LINKS },
  {
    title: "Clients",
    links: [
      { href: "/start", label: "Start a project" },
      { href: "/portal", label: "Client portal" },
    ],
  },
  { title: "Follow", links: SOCIAL_LINKS },
];

const LEGAL_LINKS = [
  { href: "/impressum", label: "Impressum" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const label = "text-[13px] font-medium tracking-[0.06em] text-white/45 uppercase";
const small = "text-white/45 transition-colors hover:text-white";

export async function Footer() {
  return (
    <footer className="bg-night px-edge pt-[clamp(64px,8.3vw,120px)] pb-8 text-white">
      <div className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-16 max-md:grid-cols-1 max-sm:gap-y-12">
        <div className="col-span-7 max-md:col-span-full">
          <Logo className="size-12 max-sm:size-10" />
          <p className="mt-[clamp(40px,5vw,72px)] max-w-[13em] font-serif text-[clamp(30px,3.2vw,46px)] leading-[1.1] tracking-[-0.02em] text-balance max-sm:text-[27px]">
            Software shaped around the way you work.
          </p>
          <p className="mt-4 text-[18px] text-white/45 max-sm:text-[16px]">Based in Vienna, working worldwide.</p>

          <div className="mt-[clamp(40px,4.4vw,64px)]">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-block font-serif text-[clamp(24px,2.2vw,32px)] leading-[1.15] tracking-[-0.015em] text-white transition-colors hover:text-white/60 max-sm:text-[22px]"
            >
              {CONTACT_EMAIL}
            </a>
            <div className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-[16px] leading-normal text-white/70 max-sm:text-[15px]">
              <a href={PHONE_HREF} className="self-start transition-colors hover:text-white">
                {STUDIO.phone}
              </a>
              <address className="not-italic">
                {STUDIO.street}
                <br />
                {STUDIO.postcode} {STUDIO.city}, {STUDIO.country}
              </address>
            </div>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="col-span-5 col-start-8 flex justify-between gap-x-10 gap-y-10 md:pt-[clamp(88px,9.4vw,136px)] max-md:col-span-full max-sm:flex-wrap"
        >
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <p className={label}>{title}</p>
              <ul className="mt-4 flex flex-col gap-2 text-[18px] max-sm:text-[17px]">
                {links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("http") ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-white/85 transition-colors hover:text-white">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-white/85 transition-colors hover:text-white">
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="mt-[clamp(72px,10vw,144px)] grid grid-cols-[1fr_auto_1fr] items-center gap-x-8 gap-y-6 text-[14px] max-sm:grid-cols-1">
        <ul className="col-start-3 row-start-1 flex flex-wrap justify-end gap-x-6 gap-y-2 max-sm:col-start-1">
          {LEGAL_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={small}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="col-start-2 row-start-1 text-center text-white/45 max-sm:col-start-1 max-sm:row-start-2">© {await getCurrentYear()} Monolinie</p>
      </div>
    </footer>
  );
}
