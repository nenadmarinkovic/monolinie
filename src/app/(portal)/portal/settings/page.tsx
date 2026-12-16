import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileForm } from "@/components/settings/profile-form";
import { SettingsSection } from "@/components/settings/settings-section";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Profile · Settings · Monolinie",
};

export default function ProfileSettingsPage() {
  return (
    <SettingsSection title="Profile" description="How you appear to the studio.">
      <Suspense fallback={<ProfileSkeleton />}>
        <Profile />
      </Suspense>
    </SettingsSection>
  );
}

async function Profile() {
  const user = await requireUser();
  return <ProfileForm user={{ name: user.name, email: user.email, company: user.company }} />;
}

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-7">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-9 w-full" />
        </div>
      ))}
    </div>
  );
}
