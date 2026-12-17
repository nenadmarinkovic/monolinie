import type { MetadataRoute } from "next";
import { LANGS, type Lang, sitePath } from "@/lib/i18n";
import { SITE_URL } from "@/lib/nav";

const PAGES = ["/", "/start", "/impressum", "/privacy", "/terms"];

function address(lang: Lang, path: string) {
  return SITE_URL + sitePath(lang, path).replace(/^\/$/, "");
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((path) => {
    const languages = { en: address("en", path), de: address("de", path), "x-default": address("en", path) };
    return LANGS.map((lang) => ({ url: address(lang, path), alternates: { languages } }));
  });
}
