export function PageHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div>
      <h1 className="font-serif text-[clamp(28px,2.6vw,38px)] leading-[1.15] tracking-[-0.02em]">{title}</h1>
      {description && <p className="mt-2 text-[15px] text-muted-foreground">{description}</p>}
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-8 flex min-h-48 items-center justify-center rounded-xl border border-dashed border-border px-6 text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}
