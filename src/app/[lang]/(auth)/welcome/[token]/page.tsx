import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExistingAccountForm, ProfileForm } from "@/components/start/welcome-forms";
import { buttonClass } from "@/components/start/styles";
import { Button } from "@/components/ui/button";
import { redirect } from "next/navigation";
import { hasGoogle } from "@/lib/auth";
import { findBrief } from "@/lib/briefs";
import { sitePath } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { getCurrentUser } from "@/lib/session";
import { WELCOME } from "@/text/auth";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getText(WELCOME)).metaTitle, robots: { index: false } };
}

const title =
  "font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.24] font-normal tracking-[-0.02em] text-balance max-sm:text-[clamp(27px,7.8vw,34px)] max-sm:leading-[1.2]";
const lead = "mt-3 text-[16px] leading-normal text-muted-foreground";

export default function WelcomePage({ params, searchParams }: PageProps<"/[lang]/welcome/[token]">) {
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
  params: PageProps<"/[lang]/welcome/[token]">["params"];
  searchParams: PageProps<"/[lang]/welcome/[token]">["searchParams"];
}) {
  const [{ token }, { error }] = await Promise.all([params, searchParams]);
  const result = await findBrief(token);
  const lang = await getLang();
  const t = WELCOME[lang];

  if (result.state === "missing" || result.state === "expired") {
    return (
      <>
        <h1 className={title}>{t.expired.title}</h1>
        <p className={lead}>
          {t.expired.text}
        </p>
        <Button size="lg" className={`${buttonClass} mt-10`} asChild>
          <Link href={sitePath(lang, "/start")}>{t.expired.action}</Link>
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
        <h1 className={title}>{t.confirmed.title}</h1>
        <p className={lead}>{t.confirmed.text(result.brief.projectName)}</p>
        <Button size="lg" className={`${buttonClass} mt-10`} asChild>
          <Link href={`/login?next=${encodeURIComponent(next)}`}>{t.confirmed.action}</Link>
        </Button>
      </>
    );
  }

  const { brief } = result;

  if (result.state === "existing") {
    return (
      <>
        <h1 className={title}>{t.existing.title}</h1>
        <p className={lead}>
          <span className="text-ink">{brief.email}</span>
          {t.existing.text(brief.projectName)}
        </p>
        <div className="mt-10">
          <ExistingAccountForm token={token} />
        </div>
      </>
    );
  }

  return (
    <>
      <h1 className={title}>{t.fresh.title}</h1>
      <p className={lead}>
        {t.fresh.text(brief.projectName)}
      </p>
      <div className="mt-10">
        <ProfileForm
          token={token}
          email={brief.email}
          name={brief.name}
          company={brief.company}
          google={hasGoogle}
          googleError={error ? t.fresh.googleError(brief.email) : null}
        />
      </div>
    </>
  );
}
