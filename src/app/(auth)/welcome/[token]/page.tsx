import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExistingAccountForm, ProfileForm } from "@/components/start/welcome-forms";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { hasGoogle } from "@/lib/auth";
import { findBrief } from "@/lib/briefs";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Welcome · Monolinie",
  robots: { index: false },
};

const title =
  "font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]";
const lead = "mt-3 text-[16px] leading-normal text-muted-foreground";

export default function WelcomePage({ params, searchParams }: PageProps<"/welcome/[token]">) {
  return (
    <div className="w-full max-w-110 self-center">
      <Suspense>
        <Welcome params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Welcome({
  params,
  searchParams,
}: {
  params: PageProps<"/welcome/[token]">["params"];
  searchParams: PageProps<"/welcome/[token]">["searchParams"];
}) {
  const [{ token }, { error }] = await Promise.all([params, searchParams]);
  const result = await findBrief(token);

  if (result.state === "missing" || result.state === "expired") {
    return (
      <>
        <h1 className={title}>This link has expired</h1>
        <p className={lead}>
          Confirmation links work for 7 days and only once. Send your brief again and you’ll get a fresh link by email.
        </p>
        <Button size="lg" className={`${buttonClass} mt-10`} asChild>
          <Link href="/start">Start your project</Link>
        </Button>
      </>
    );
  }

  if (result.state === "confirmed") {
    const next = result.brief.projectId ? `/portal/projects/${result.brief.projectId}` : "/portal";
    const user = await getCurrentUser();
    if (user?.email === result.brief.email) redirect(next);
    return (
      <>
        <h1 className={title}>Already confirmed</h1>
        <p className={lead}>{result.brief.projectName} is waiting for you in the client portal.</p>
        <Button size="lg" className={`${buttonClass} mt-10`} asChild>
          <Link href={`/login?next=${encodeURIComponent(next)}`}>Go to the portal</Link>
        </Button>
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
        <ProfileForm
          token={token}
          email={brief.email}
          name={brief.name}
          company={brief.company}
          google={hasGoogle}
          googleError={error ? `Use the Google account for ${brief.email}, or set a password below.` : null}
        />
      </div>
    </>
  );
}
