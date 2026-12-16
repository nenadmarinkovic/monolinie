import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExistingAccountForm, ProfileForm } from "@/components/start/welcome-forms";
import { buttonClass } from "@/components/start/styles";
import { findBrief } from "@/lib/briefs";

export const metadata: Metadata = {
  title: "Welcome · Monolinie",
  robots: { index: false },
};

const title =
  "font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]";
const lead = "mt-3 text-[16px] leading-normal text-muted-foreground";

export default function WelcomePage({ params }: PageProps<"/welcome/[token]">) {
  return (
    <div className="w-full max-w-110 self-center">
      <Suspense>
        <Welcome params={params} />
      </Suspense>
    </div>
  );
}

async function Welcome({ params }: { params: PageProps<"/welcome/[token]">["params"] }) {
  const { token } = await params;
  const result = await findBrief(token);

  if (result.state === "missing" || result.state === "expired") {
    return (
      <>
        <h1 className={title}>This link has expired</h1>
        <p className={lead}>
          Confirmation links work for 7 days and only once. Send your brief again and we’ll email you a fresh link.
        </p>
        <Link href="/#start" className={`${buttonClass} mt-10 bg-ink text-ground hover:bg-ink/88`}>
          Start your project
        </Link>
      </>
    );
  }

  if (result.state === "confirmed") {
    const next = result.brief.projectId ? `/portal/projects/${result.brief.projectId}` : "/portal";
    return (
      <>
        <h1 className={title}>Already confirmed</h1>
        <p className={lead}>{result.brief.projectName} is waiting for you in the client portal.</p>
        <Link
          href={`/login?next=${encodeURIComponent(next)}`}
          className={`${buttonClass} mt-10 bg-ink text-ground hover:bg-ink/88`}
        >
          Go to the portal
        </Link>
      </>
    );
  }

  const { brief } = result;

  if (result.state === "existing") {
    return (
      <>
        <h1 className={title}>Welcome back</h1>
        <p className={lead}>
          <span className="text-ink">{brief.email}</span> already has a portal account. Add {brief.projectName} to it and
          sign in to follow along.
        </p>
        <div className="mt-10">
          <ExistingAccountForm token={token} />
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className={title}>Your email is confirmed</h1>
      <p className={lead}>
        Set up your profile and {brief.projectName} opens in the client portal, where you can follow progress and talk to the
        studio.
      </p>
      <div className="mt-10">
        <ProfileForm token={token} email={brief.email} name={brief.name} company={brief.company} />
      </div>
    </>
  );
}
