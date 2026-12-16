"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { NativeSelect } from "@/components/ui/native-select";
import { authClient } from "@/lib/auth-client";

const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "de", label: "Deutsch" },
];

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
          <NativeSelect id="language" value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </NativeSelect>
          <FieldDescription>Used for emails and invoices from the studio.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="time-zone">Time zone</FieldLabel>
          <NativeSelect id="time-zone" value={zone} onChange={(e) => setZone(e.target.value)}>
            {zones.map((item) => (
              <option key={item} value={item}>
                {item.replaceAll("_", " ")}
              </option>
            ))}
          </NativeSelect>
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
