export const NAV_LINKS = [
  { href: "/#services", label: "What we do" },
  { href: "/#process", label: "Process" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#contact", label: "Contact" },
];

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
  country: "Austria",
  phone: "+43 1 234 56 78",
};

export const PHONE_HREF = `tel:${STUDIO.phone.replace(/\s/g, "")}`;
