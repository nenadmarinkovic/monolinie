import Link from "next/link";
import { cacheLife } from "next/cache";
import { Logo } from "@/components/logo";
import { sitePath } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { navLinks, SOCIAL_LINKS } from "@/lib/nav";
import { COMMON } from "@/text/common";

export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

const label = "text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase";
const small = "text-muted-foreground transition-colors hover:text-ink";

export async function Footer() {
  const lang = await getLang();
  const t = COMMON[lang];
  const columns = [
    { title: t.studio, links: navLinks(lang) },
    {
      title: t.clients,
      links: [
        { href: sitePath(lang, "/start"), label: t.startProject },
        { href: "/portal", label: t.clientPortal },
      ],
    },
    { title: t.follow, links: SOCIAL_LINKS },
  ];
  const legal = [
    { href: sitePath(lang, "/impressum"), label: t.impressum },
    { href: sitePath(lang, "/privacy"), label: t.privacy },
    { href: sitePath(lang, "/terms"), label: t.terms },
  ];

  return (
    <footer className="px-edge pt-(--space) pb-8">
      <div className="grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] gap-y-16 max-md:grid-cols-1 max-sm:gap-y-12">
        <div className="col-span-7 max-md:col-span-full">
          <Logo className="size-12 max-sm:size-10" />
          <p className="mt-[clamp(40px,5vw,72px)] max-w-[13em] font-serif text-[clamp(30px,3.2vw,46px)] leading-[1.1] tracking-[-0.02em] text-balance max-sm:text-[27px]">
            {t.claim}
          </p>
          <p className="mt-4 text-[18px] text-muted-foreground max-sm:text-[16px]">{t.based}</p>
        </div>

        <nav
          aria-label={t.footer}
          className="col-span-5 col-start-8 flex flex-wrap justify-between gap-x-10 gap-y-10 md:pt-[clamp(88px,9.4vw,136px)] max-md:col-span-full"
        >
          {columns.map(({ title, links }) => (
            <div key={title}>
              <p className={label}>{title}</p>
              <ul className="mt-4 flex flex-col gap-2 text-[18px] max-sm:text-[17px]">
                {links.map((link) => (
                  <li key={link.href}>
                    {link.href.startsWith("http") ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer" className="text-ink transition-colors hover:text-muted-foreground">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href} className="text-ink transition-colors hover:text-muted-foreground">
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
        <ul className="col-start-3 row-start-1 flex flex-wrap justify-end gap-x-6 gap-y-2 max-sm:col-start-1 max-sm:justify-start">
          {legal.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className={small}>
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="col-start-2 row-start-1 text-center text-muted-foreground max-sm:col-start-1 max-sm:row-start-2 max-sm:text-left">Monolinie © {await getCurrentYear()}</p>
      </div>
    </footer>
  );
}
