"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
];

function zoneLabel(zone: string) {
  return zone.replaceAll("_", " ");
}

function detectTimeZone() {
  return typeof Intl === "undefined" ? "UTC" : Intl.DateTimeFormat().resolvedOptions().timeZone;
}

export function PreferencesForm({ locale, timeZone }: { locale: string; timeZone: string | null }) {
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
      toast.error(error.message ?? "Couldn’t save your preferences.");
      return;
    }
    toast.success("Preferences saved");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit}>
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="language">Language</FieldLabel>
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger id="language">
              <SelectValue>{LANGUAGES.find((item) => item.value === language)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldDescription>Used for emails and invoices from the studio.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="time-zone">Time zone</FieldLabel>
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
          <FieldDescription>Dates and deadlines are shown in this time zone.</FieldDescription>
        </Field>
        <div>
          <Button type="submit" disabled={!changed || pending}>
            {pending ? "Saving…" : "Save preferences"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
