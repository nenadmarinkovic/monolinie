import type { Metadata } from "next";
import { Suspense } from "react";
import { FieldsSkeleton } from "@/components/portal/skeletons";
import { DeleteAccount } from "@/components/settings/delete-account";
import { PreferencesForm } from "@/components/settings/preferences-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { getLang, getText } from "@/lib/lang";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { SETTINGS } from "@/text/settings";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getText(SETTINGS);
  return { title: `${t.nav.account} · ${t.title} · Monolinie` };
}

export default async function AccountSettingsPage() {
  const t = (await getText(SETTINGS)).preferences;

  return (
    <>
      <SettingsSection title={t.title} description={t.description}>
        <Suspense fallback={<FieldsSkeleton count={2} />}>
          <Preferences />
        </Suspense>
      </SettingsSection>
      <Suspense>
        <Deletion />
      </Suspense>
    </>
  );
}

async function Preferences() {
  const user = await requireUser();
  return <PreferencesForm locale={await getLang()} timeZone={user.timeZone} />;
}

async function Deletion() {
  const user = await requireUser();
  if (user.role === "ADMIN") return null;
  const t = (await getText(SETTINGS)).remove;
  const [projects, credential] = await Promise.all([
    prisma.project.count({ where: { clientId: user.id } }),
    prisma.account.findFirst({ where: { userId: user.id, providerId: "credential" }, select: { id: true } }),
  ]);
  return (
    <SettingsSection title={t.title} description={t.description}>
      <DeleteAccount blocked={projects > 0} hasPassword={Boolean(credential)} />
    </SettingsSection>
  );
}
