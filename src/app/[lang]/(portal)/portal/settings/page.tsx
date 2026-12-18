import type { Metadata } from "next";
import { Suspense } from "react";
import { FieldsSkeleton } from "@/components/portal/skeletons";
import { ProfileForm } from "@/components/settings/profile-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { getText } from "@/lib/lang";
import { requireUser } from "@/lib/session";
import { SETTINGS } from "@/text/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getText(SETTINGS);
  return { title: `${t.nav.profile} · ${t.title} · Monolinie` };
}

export default async function ProfileSettingsPage() {
  const t = await getText(SETTINGS);

  return (
    <SettingsSection title={t.nav.profile} description={t.profile.description}>
      <Suspense fallback={<FieldsSkeleton count={3} />}>
        <Profile />
      </Suspense>
    </SettingsSection>
  );
}

async function Profile() {
  const user = await requireUser();
  return <ProfileForm user={{ name: user.name, email: user.email, company: user.company }} />;
}
