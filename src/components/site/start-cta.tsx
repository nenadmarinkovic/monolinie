import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";

export function StartCta({ title = "Have something in mind?", text = "Tell us about it. Rough ideas are welcome." }: { title?: string; text?: string }) {
  return (
    <section className="px-edge pb-[clamp(64px,8.3vw,120px)]">
      <Link
        href="/start"
        className="group/cta flex flex-wrap items-end justify-between gap-8 surface-card p-[clamp(28px,4vw,56px)] transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--hair-strong)] focus-visible:ring-3 focus-visible:ring-ink/25 focus-visible:outline-none motion-reduce:hover:translate-y-0"
      >
        <span>
          <span className="block font-serif text-[clamp(28px,2.8vw,40px)] leading-[1.15] tracking-[-0.02em]">{title}</span>
          <span className="mt-3 block text-[clamp(16px,1.3vw,18px)] text-muted-foreground">{text}</span>
        </span>
        <span className="inline-flex h-14 items-center gap-2.5 rounded-full bg-ink px-7.5 text-[16px] font-medium text-ground">
          Start your project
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
