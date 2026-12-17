export const LABEL = "text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase";

export const TITLE = "font-serif text-[clamp(24px,2.2vw,32px)] leading-[1.15] tracking-[-0.015em]";

export const ITEM = "text-[clamp(19px,1.6vw,23px)] leading-[1.3] tracking-[-0.01em]";

export const BODY = "text-[clamp(16px,1.2vw,17px)] leading-relaxed text-muted-foreground";

export const INDEX = "text-[13px] text-muted-foreground tabular-nums";

export const SECTION = "scroll-mt-(--head) py-(--space)";

export const BLOCK = "px-edge";

export const NEXT_BLOCK = `${BLOCK} pt-(--space)`;

export const GRID = "grid grid-cols-12 gap-x-[clamp(12px,2.22vw,32px)] max-md:grid-cols-1";

export const ASIDE = "col-span-4 max-md:col-span-full";

export const MAIN = "col-span-7 col-start-6 max-md:col-span-full max-md:col-start-1";

export function index(n: number) {
  return String(n + 1).padStart(2, "0");
}
