import type { Metadata } from "next";
import { Suspense } from "react";
import { DeleteAccount } from "@/components/settings/delete-account";
import { PreferencesForm } from "@/components/settings/preferences-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { Skeleton } from "@/components/ui/skeleton";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Account · Settings · Monolinie",
};

export default function AccountSettingsPage() {
  return (
    <>
      <SettingsSection title="Language and region" description="How the portal speaks to you and tells time.">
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
  return <PreferencesForm locale={user.locale} timeZone={user.timeZone} />;
}

async function Deletion() {
  const user = await requireUser();
  if (user.role === "ADMIN") return null;
  const [projects, credential] = await Promise.all([
    prisma.project.count({ where: { clientId: user.id } }),
    prisma.account.findFirst({ where: { userId: user.id, providerId: "credential" }, select: { id: true } }),
  ]);
  return (
    <SettingsSection title="Delete account" description="Remove your account and sign-in details for good.">
      <DeleteAccount blocked={projects > 0} hasPassword={Boolean(credential)} />
    </SettingsSection>
  );
}

function FieldsSkeleton({ count }: { count: number }) {
  return (
    <div className="flex flex-col gap-7">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
    </div>
  );
}
