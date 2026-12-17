export const LANGS = ["en", "de"] as const;

export type Lang = (typeof LANGS)[number];

export const LANG_COOKIE = "lang";
export const LANG_HEADER = "x-lang";

export const LANG_NAME: Record<Lang, string> = { en: "English", de: "Deutsch" };

export const DATE_LOCALE: Record<Lang, string> = { en: "en-GB", de: "de-AT" };

export function isLang(value: unknown): value is Lang {
  return LANGS.includes(value as Lang);
}

export function toLang(value: unknown): Lang {
  return isLang(value) ? value : "en";
}

export function text<T>(en: T, de: NoInfer<T>): Record<Lang, T> {
  return { en, de };
}

export function sitePath(lang: Lang, path: string) {
  return lang === "en" ? path : `/${lang}${path.replace(/^\/(?=#|$)/, "")}`;
}

export function splitLang(pathname: string): { prefix: Lang | null; path: string } {
  const match = pathname.match(/^\/(en|de)(?=\/|$)/);
  return match ? { prefix: match[1] as Lang, path: pathname.slice(match[0].length) || "/" } : { prefix: null, path: pathname };
}

export function isPortalPath(path: string) {
  return /^\/(portal|login|welcome)(?=\/|$)/.test(path);
}
