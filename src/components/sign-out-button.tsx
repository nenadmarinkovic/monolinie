"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function SignOutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await authClient.signOut();
        router.push("/login");
        router.refresh();
      }}
      className="cursor-pointer rounded-full px-3.5 py-2 text-[15px] text-ink transition-colors hover:bg-ink/7"
    >
      Sign out
    </button>
  );
}
