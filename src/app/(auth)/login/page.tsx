import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { hasGoogle, hasMicrosoft } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign in · Monolinie",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-10 md:mt-[4vh]">
      <div className="text-center">
        <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">Client portal</p>
        <h1 className="mt-4 font-serif text-[clamp(30px,2.8vw,40px)] leading-[1.2] font-normal tracking-[-0.02em]">
          Welcome back.
        </h1>
        <p className="mx-auto mt-3 max-w-[22em] text-[16px] leading-normal text-balance text-muted-foreground">
          Sign in to follow your projects, share feedback with the studio and keep track of invoices.
        </p>
      </div>
      <Suspense>
        <LoginForm google={hasGoogle} microsoft={hasMicrosoft} />
      </Suspense>
    </div>
  );
}
