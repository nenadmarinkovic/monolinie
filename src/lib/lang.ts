import { headers } from "next/headers";
import { lang } from "next/root-params";
import type { Metadata } from "next";
import { LANG_HEADER, type Lang, LANGS, sitePath, toLang } from "@/lib/i18n";
import { HOME } from "@/text/home";

const OG_LOCALE: Record<Lang, string> = { en: "en_GB", de: "de_AT" };

export async function getLang() {
  return toLang(await lang());
}

export async function getText<T>(texts: Record<Lang, T>) {
  return texts[await getLang()];
}

export async function siteMetadata(path: string, texts: Record<Lang, { title: string; description: string }>): Promise<Metadata> {
  const current = await getLang();
  const other = LANGS.filter((item) => item !== current);
  const images = [{ url: `/og/${current}.png`, width: 1200, height: 630, alt: `Monolinie. ${HOME[current].claim}` }];
  return {
    ...texts[current],
    openGraph: {
      ...texts[current],
      type: "website",
      siteName: "Monolinie",
      url: sitePath(current, path),
      locale: OG_LOCALE[current],
      alternateLocale: other.map((item) => OG_LOCALE[item]),
      images,
    },
    twitter: { ...texts[current], card: "summary_large_image", images },
    alternates: {
      canonical: sitePath(current, path),
      languages: { en: sitePath("en", path), de: sitePath("de", path), "x-default": sitePath("en", path) },
    },
  };
}

export async function getActionLang() {
  return toLang((await headers()).get(LANG_HEADER));
}

export async function getActionText<T>(texts: Record<Lang, T>) {
  return texts[await getActionLang()];
}
