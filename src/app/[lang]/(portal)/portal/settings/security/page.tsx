import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsSectionSkeleton } from "@/components/portal/skeletons";
import { OtherSessions } from "@/components/settings/other-sessions";
import { PasswordForm } from "@/components/settings/password-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { TwoFactor } from "@/components/settings/two-factor";
import { getText } from "@/lib/lang";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { SETTINGS } from "@/text/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getText(SETTINGS);
  return { title: `${t.nav.security} · ${t.title} · Monolinie` };
}

export default async function SecuritySettingsPage() {
  const t = await getText(SETTINGS);

  return (
    <>
      <SettingsSection title={t.password.title} description={t.password.description}>
        <PasswordForm />
      </SettingsSection>
      <Suspense fallback={<SettingsSectionSkeleton />}>
        <TwoFactorSection />
      </Suspense>
      <SettingsSection title={t.devices.title} description={t.devices.description}>
        <OtherSessions />
      </SettingsSection>
    </>
  );
}

async function TwoFactorSection() {
  const user = await requireUser();
  const credential = await prisma.account.findFirst({
    where: { userId: user.id, providerId: "credential" },
    select: { id: true },
  });
  const t = (await getText(SETTINGS)).twoFactor;
  const description =
    user.role === "ADMIN" && !user.twoFactorEnabled
      ? t.studio
      : t.description;
  return (
    <SettingsSection title={t.title} description={description}>
      <TwoFactor enabled={user.twoFactorEnabled} hasPassword={Boolean(credential)} />
    </SettingsSection>
  );
}
