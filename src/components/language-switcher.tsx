"use client";

import { Hint } from "@/components/hint";
import { useLang } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { isPortalPath, LANG_COOKIE, LANG_NAME, type Lang, sitePath, splitLang } from "@/lib/i18n";

const SWITCH: Record<Lang, string> = { en: "Switch to English", de: "Auf Deutsch wechseln" };

export function saveLanguage(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}

async function switchTo(lang: Lang) {
  const { pathname, search, hash } = window.location;
  const { path } = splitLang(pathname);
  saveLanguage(lang);
  if (!isPortalPath(path)) {
    window.location.assign(sitePath(lang, path) + search + hash);
    return;
  }
  if (path.startsWith("/portal")) await authClient.updateUser({ locale: lang }).catch(() => {});
  window.location.reload();
}

export function useLanguage() {
  const current = useLang();
  const next: Lang = current === "en" ? "de" : "en";
  return { current, name: LANG_NAME[current], label: SWITCH[next], next, toggle: () => switchTo(next) };
}

export function LanguageSwitcher() {
  const { current, next, label, toggle } = useLanguage();

  return (
    <Hint label={label}>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        lang={next}
        onClick={toggle}
        aria-label={label}
        className="size-9 border-0 pt-px text-[14px] leading-none tracking-[0.04em] uppercase hover:bg-ink/7 focus-visible:ring-3 focus-visible:ring-ink/25"
      >
        {current}
      </Button>
    </Hint>
  );
}
