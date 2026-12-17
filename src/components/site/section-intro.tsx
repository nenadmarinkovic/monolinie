import { LABEL } from "@/components/site/styles";
import { cn } from "cn";

export function SectionIntro({ eyebrow, title, center, children }: { eyebrow: string; title: React.ReactNode; center?: boolean; children?: React.ReactNode }) {
  return (
    <div className={cn("px-edge pb-[calc(var(--space)*2/3)]", center && "text-center pin:pb-[min(calc(var(--space)*2/3),7vh)]")}>
      <h2 className={LABEL}>{eyebrow}</h2>
      <p className={cn("mt-5 max-w-[34ch] text-[clamp(26px,2.3vw,34px)] leading-[1.25] tracking-[-0.02em] text-pretty max-sm:text-[24px]", center && "mx-auto text-balance")}>
        <span className={cn("text-muted-foreground", center && "block")}>{title}</span>
        {children && <> {children}</>}
      </p>
    </div>
  );
}
