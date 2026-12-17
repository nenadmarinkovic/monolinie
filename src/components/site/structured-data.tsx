import { LANGS, sitePath } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { CONTACT_EMAIL, SITE_URL, SOCIAL_LINKS, STUDIO } from "@/lib/nav";
import { COMMON } from "@/text/common";
import { PRICING } from "@/text/home";
import { LABELS, TYPE_TEXT } from "@/text/labels";

const TYPES = ["WEBSITE", "SHOP", "PLATFORM", "AUTOMATION"] as const;

const STUDIO_ID = `${SITE_URL}/#studio`;

function startingPrice(type: (typeof TYPES)[number]) {
  const plan = PRICING.en.plans.find((item) => item.type === type);
  if (!plan) return undefined;
  return {
    "@type": "PriceSpecification",
    minPrice: Number(plan.price.replace(/\D/g, "")),
    priceCurrency: "EUR",
    valueAddedTaxIncluded: false,
  };
}

export async function StructuredData() {
  const lang = await getLang();
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": STUDIO_ID,
        name: "Monolinie",
        description: COMMON[lang].description,
        url: SITE_URL,
        logo: `${SITE_URL}/apple-icon.png`,
        image: `${SITE_URL}/og/${lang}.png`,
        email: CONTACT_EMAIL,
        telephone: STUDIO.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: STUDIO.street,
          postalCode: STUDIO.postcode,
          addressLocality: STUDIO.city,
          addressCountry: "AT",
        },
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          opens: "09:00",
          closes: "17:00",
        },
        knowsLanguage: LANGS,
        sameAs: SOCIAL_LINKS.map((link) => link.href),
        makesOffer: TYPES.map((type) => ({
          "@type": "Offer",
          itemOffered: { "@type": "Service", name: LABELS[lang].type[type], description: TYPE_TEXT[lang][type].description },
          priceSpecification: startingPrice(type),
        })),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: "Monolinie",
        url: SITE_URL + sitePath(lang, "/"),
        inLanguage: lang,
        publisher: { "@id": STUDIO_ID },
      },
    ],
  };

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
