"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useText } from "@/components/lang-provider";
import { saveLanguage } from "@/components/language-switcher";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";
import { LANG_NAME, LANGS, type Lang } from "@/lib/i18n";
import { SETTINGS } from "@/text/settings";

function zoneLabel(zone: string) {
  return zone.replaceAll("_", " ");
}

function detectTimeZone() {
  return typeof Intl === "undefined" ? "UTC" : Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function PreferencesForm({ locale, timeZone }: { locale: Lang; timeZone: string | null }) {
  const s = useText(SETTINGS);
  const t = s.preferences;
  const router = useRouter();
  const [language, setLanguage] = useState(locale);
  const [zone, setZone] = useState(() => timeZone ?? detectTimeZone());
  const [pending, setPending] = useState(false);
  const zones = useMemo(() => {
    const all = Intl.supportedValuesOf("timeZone");
    return all.includes(zone) ? all : [zone, ...all];
  }, [zone]);
  const changed = language !== locale || zone !== timeZone;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const { error } = await authClient.updateUser({ locale: language, timeZone: zone });
    setPending(false);
    if (error) {
      toast.error(t.failed);
      return;
    }
    if (language !== locale) {
      saveLanguage(language);
      window.location.reload();
      return;
    }
    toast.success(t.saved);
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="language">{t.language}</FieldLabel>
          <Select value={language} onValueChange={(value) => setLanguage(value as Lang)}>
            <SelectTrigger id="language">
              <SelectValue>{LANG_NAME[language]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LANGS.map((item) => (
                <SelectItem key={item} value={item}>
                  {LANG_NAME[item]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{t.languageHint}</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="time-zone">{t.timeZone}</FieldLabel>
          <Select value={zone} onValueChange={setZone}>
            <SelectTrigger id="time-zone">
              <SelectValue>{timeZone ? zoneLabel(zone) : undefined}</SelectValue>
            </SelectTrigger>
            <SelectContent className="max-h-[min(20rem,var(--radix-select-content-available-height))]">
              {zones.map((item) => (
                <SelectItem key={item} value={item}>
                  {zoneLabel(item)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>{t.timeZoneHint}</FieldDescription>
        </Field>
        <div>
          <Button type="submit" disabled={!changed || pending}>
            {pending ? s.saving : t.save}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
