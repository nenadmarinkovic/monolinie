import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { hasGoogle, hasMicrosoft } from "@/lib/auth";
import { getText } from "@/lib/lang";
import { LOGIN } from "@/text/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(LOGIN)).metaTitle };
}

export default async function LoginPage() {
  const t = await getText(LOGIN);

  return (
    <div className="mx-auto flex w-full max-w-100 flex-col gap-10 md:mt-[4vh]">
      <div className="text-center">
        <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{t.eyebrow}</p>
        <h1 className="mt-4 font-serif text-[clamp(30px,2.8vw,40px)] leading-[1.2] font-normal tracking-[-0.02em]">
          {t.title}
        </h1>
        <p className="mx-auto mt-3 max-w-[22em] text-[16px] leading-normal text-balance text-muted-foreground">
          {t.intro}
        </p>
      </div>
      <Suspense>
        <LoginForm google={hasGoogle} microsoft={hasMicrosoft} />
      </Suspense>
    </div>
  );
}
