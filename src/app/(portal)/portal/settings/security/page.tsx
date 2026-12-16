import type { Metadata } from "next";
import { Suspense } from "react";
import { OtherSessions } from "@/components/settings/other-sessions";
import { PasswordForm } from "@/components/settings/password-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { TwoFactor } from "@/components/settings/two-factor";
import { Skeleton } from "@/components/ui/skeleton";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Security · Settings · Monolinie",
};

export default function SecuritySettingsPage() {
  return (
    <>
      <SettingsSection title="Password" description="Change the password you use to sign in.">
        <PasswordForm />
      </SettingsSection>
      <Suspense fallback={<SectionSkeleton />}>
        <TwoFactorSection />
      </Suspense>
      <SettingsSection title="Devices" description="Signed in somewhere you no longer use? Sign out everywhere except here.">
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
  const description =
    user.role === "ADMIN" && !user.twoFactorEnabled
      ? "Studio accounts can see every client’s projects and invoices. Turn this on to protect them."
      : "Ask for a code from your authenticator app when you sign in with your password.";
  return (
    <SettingsSection title="Two-factor authentication" description={description}>
      <TwoFactor enabled={user.twoFactorEnabled} hasPassword={Boolean(credential)} />
    </SettingsSection>
  );
}

function SectionSkeleton() {
  return (
    <section className="border-t border-border py-8">
      <Skeleton className="h-5 w-48" />
      <Skeleton className="mt-2 h-4 w-80" />
      <Skeleton className="mt-6 h-10 w-56" />
    </section>
  );
}
