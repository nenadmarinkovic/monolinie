export function PageIntro({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <section className="px-edge pt-[clamp(56px,8.3vw,120px)] pb-[clamp(56px,7vw,104px)]">
      <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{eyebrow}</p>
      <h1 className="mt-6 max-w-[18em] font-serif text-[clamp(34px,3.75vw,54px)] leading-[1.2] font-normal tracking-[-0.02em] text-balance max-sm:text-[clamp(27px,7.8vw,34px)]">
        {title}
      </h1>
      {children && (
        <p className="mt-6 max-w-[34em] text-[clamp(17px,1.4vw,20px)] leading-normal text-muted-foreground">{children}</p>
      )}
    </section>
  );
}
