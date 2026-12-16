import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { hasGoogle } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in · Monolinie",
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-100 self-center">
      <h1 className="font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]">
        Client portal
      </h1>
      <p className="mt-3 text-[16px] leading-normal text-muted-foreground">Sign in to follow your projects with the studio.</p>
      <div className="mt-10">
        <Suspense>
          <LoginForm google={hasGoogle} />
        </Suspense>
      </div>
    </div>
  );
}
