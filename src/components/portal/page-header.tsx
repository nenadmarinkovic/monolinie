import { cn } from "cn";

export function PortalPage({
  eyebrow,
  title,
  description,
  actions,
  aside,
  narrow,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  narrow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-x-[clamp(40px,6vw,112px)] gap-y-8 lg:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-8 lg:sticky lg:top-[calc(var(--head)+1.5rem)]">
        <div className="flex flex-col gap-3">
          {eyebrow && <p className="text-[13px] text-muted-foreground">{eyebrow}</p>}
          <h1 className="font-serif text-[clamp(28px,2.4vw,36px)] leading-[1.15] tracking-[-0.02em] text-balance">{title}</h1>
          {description && <div className="text-[15px] leading-relaxed text-muted-foreground">{description}</div>}
          {actions && <div className="mt-2 flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {aside}
      </aside>
      <div className={cn("min-w-0", narrow && "max-w-190")}>{children}</div>
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="surface-soft flex min-h-48 items-center justify-center px-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
