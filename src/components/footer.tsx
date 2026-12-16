import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/logo";
import { CONTACT_EMAIL, NAV_LINKS } from "@/lib/nav";

async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const COLUMNS = [
  { title: "Studio", links: NAV_LINKS },
  { title: "Clients", links: [{ href: "/portal", label: "Client portal" }] },
  { title: "Legal", links: [{ href: "/impressum", label: "Impressum" }] },
];

const label = "text-[13px] font-medium tracking-[0.06em] text-white/45 uppercase";

export async function Footer() {
  return (
    <footer className="bg-night px-edge pt-[clamp(64px,8.3vw,120px)] pb-8 text-white">
      <div className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-16 max-md:grid-cols-1 max-sm:gap-y-12">
        <div className="col-span-6 max-md:col-span-full">
          <Logo className="size-12 max-sm:size-10" />
          <p className="mt-[clamp(40px,5vw,72px)] max-w-[13em] font-serif text-[clamp(30px,3.2vw,46px)] leading-[1.1] tracking-[-0.02em] text-balance max-sm:text-[27px]">
            Software shaped around the way you work.
          </p>
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="mt-6 inline-block font-serif text-[clamp(24px,2.2vw,32px)] leading-[1.15] tracking-[-0.015em] text-white/60 transition-colors hover:text-white max-sm:text-[22px]"
          >
            {CONTACT_EMAIL}
          </a>
          <p className="mt-3 text-[18px] text-white/45 max-sm:text-[16px]">Based in Vienna, working worldwide.</p>
        </div>
        <nav aria-label="Footer" className="col-span-5 col-start-8 flex justify-between gap-8 max-md:col-span-full max-md:justify-start max-md:gap-x-16 max-sm:flex-wrap max-sm:gap-x-12 max-sm:gap-y-10">
          {COLUMNS.map(({ title, links }) => (
            <div key={title}>
              <p className={label}>{title}</p>
              <ul className="mt-4 flex flex-col gap-2 text-[18px] max-sm:text-[17px]">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-white/85 transition-colors hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <p className="mt-[clamp(72px,10vw,144px)] text-center text-[14px] text-white/45">Copyright © {await getCurrentYear()} Monolinie</p>
    </footer>
  );
}
