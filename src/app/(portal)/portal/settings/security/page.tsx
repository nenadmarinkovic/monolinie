import type { Metadata } from "next";
import { OtherSessions } from "@/components/settings/other-sessions";
import { PasswordForm } from "@/components/settings/password-form";
import { SettingsSection } from "@/components/settings/settings-section";

export const metadata: Metadata = {
  title: "Security · Settings · Monolinie",
};

export default function SecuritySettingsPage() {
  return (
    <>
      <SettingsSection title="Password" description="Change the password you use to sign in.">
        <PasswordForm />
      </SettingsSection>
      <SettingsSection title="Devices" description="Signed in somewhere you no longer use? Sign out everywhere except here.">
        <OtherSessions />
      </SettingsSection>
    </>
  );
}
