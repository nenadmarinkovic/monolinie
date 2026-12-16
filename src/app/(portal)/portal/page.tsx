import type { Metadata } from "next";
import { Suspense } from "react";
import { SignOutButton } from "@/components/sign-out-button";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Portal · Monolinie",
};

export default function PortalPage() {
  return (
    <main className="px-edge py-16">
      <Suspense>
        <SignedIn />
      </Suspense>
    </main>
  );
}

async function SignedIn() {
  const user = await requireUser();
  return (
    <div className="flex flex-col items-start gap-6">
      <p className="font-serif text-[clamp(28px,3vw,44px)] leading-[1.1] tracking-[-0.02em]">Signed in as {user.name}</p>
      <SignOutButton />
    </div>
  );
}
