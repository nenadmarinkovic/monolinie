import { type Lang, sitePath } from "@/lib/i18n";
import { COMMON } from "@/text/common";

const SECTIONS = ["services", "process", "pricing", "contact"] as const;

export function navLinks(lang: Lang) {
  return SECTIONS.map((section) => ({ href: sitePath(lang, `/#${section}`), label: COMMON[lang].nav[section] }));
}

export const SITE_URL = "https://monolinie.com";

export const CONTACT_EMAIL = "hello@monolinie.com";

export const SOCIAL_LINKS = [
  { href: "https://github.com/monolinie", label: "GitHub" },
  { href: "https://www.linkedin.com/company/monolinie", label: "LinkedIn" },
];

export const STUDIO = {
  owner: "Max Mustermann",
  vatId: "ATU12345678",
  authority: "Magistratisches Bezirksamt für den 1. Bezirk, Wien",
  chamber: "Wirtschaftskammer Wien",
  street: "Musterstraße 1",
  postcode: "1010",
  city: "Wien",
  country: { en: "Austria", de: "Österreich" },
  phone: "+43 1 234 56 78",
};

export const PHONE_HREF = `tel:${STUDIO.phone.replace(/\s/g, "")}`;
