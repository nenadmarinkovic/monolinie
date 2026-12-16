export function SectionIntro({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(48px,6vw,88px)]">
      <h2 className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{eyebrow}</h2>
      <p className="mt-5 max-w-[34ch] text-[clamp(26px,2.3vw,34px)] leading-[1.25] tracking-[-0.02em] text-pretty max-sm:text-[24px]">
        <span className="text-muted-foreground">{title}</span>
        {children && <> {children}</>}
      </p>
    </div>
  );
}
