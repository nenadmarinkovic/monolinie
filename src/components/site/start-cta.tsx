import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { TITLE } from "@/components/site/styles";
import { sitePath } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { COMMON } from "@/text/common";
import { HOME } from "@/text/home";

export async function StartCta() {
  const lang = await getLang();
  const { title, text } = HOME[lang].cta;

  return (
    <section className="px-edge pb-[clamp(64px,8.3vw,120px)]">
      <Link
        href={sitePath(lang, "/start")}
        className="group/cta flex flex-wrap items-end justify-between gap-8 surface-card p-[clamp(28px,4vw,56px)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--hair-strong)] focus-visible:ring-3 focus-visible:ring-ink/25 focus-visible:outline-none motion-reduce:hover:translate-y-0"
      >
        <span>
          <span className={`block ${TITLE}`}>{title}</span>
          <span className="mt-3 block text-[clamp(16px,1.3vw,18px)] text-muted-foreground">{text}</span>
        </span>
        <span className="inline-flex h-14 items-center gap-2.5 rounded-full bg-ink px-7.5 text-[16px] font-medium text-ground">
          {COMMON[lang].startYourProject}
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={20}
            strokeWidth={1.8}
            aria-hidden
            className="transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)] group-hover/cta:translate-x-1 motion-reduce:transition-none"
          />
        </span>
      </Link>
    </section>
  );
}
