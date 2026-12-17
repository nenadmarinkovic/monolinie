import { headers } from "next/headers";
import { lang } from "next/root-params";
import type { Metadata } from "next";
import { LANG_HEADER, type Lang, sitePath, toLang } from "@/lib/i18n";

export async function getLang() {
  return toLang(await lang());
}

export async function getText<T>(texts: Record<Lang, T>) {
  return texts[await getLang()];
}

export async function siteMetadata(path: string, texts: Record<Lang, { title: string; description?: string }>): Promise<Metadata> {
  const current = await getLang();
  return {
    ...texts[current],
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
