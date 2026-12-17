import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/settings-section";
import { ThemePicker } from "@/components/settings/theme-picker";
import { getText } from "@/lib/lang";
import { SETTINGS } from "@/text/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getText(SETTINGS);
  return { title: `${t.nav.appearance} · ${t.title} · Monolinie` };
}

export default async function AppearanceSettingsPage() {
  const t = (await getText(SETTINGS)).theme;

  return (
    <SettingsSection title={t.title} description={t.description}>
      <ThemePicker />
    </SettingsSection>
  );
}
