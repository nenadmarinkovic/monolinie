import type { Metadata } from "next";
import { SettingsSection } from "@/components/settings/settings-section";
import { ThemePicker } from "@/components/settings/theme-picker";

export const metadata: Metadata = {
  title: "Appearance · Settings · Monolinie",
};

export default function AppearanceSettingsPage() {
  return (
    <SettingsSection title="Theme" description="Choose how the portal looks. System follows your device.">
      <ThemePicker />
    </SettingsSection>
  );
}
