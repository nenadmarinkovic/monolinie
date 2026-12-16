import Link from "next/link";
import { cn } from "cn";

export function PortalPage({
  title,
  parent,
  description,
  actions,
  aside,
  narrow,
  children,
}: {
  title: React.ReactNode;
  parent?: { href: string; label: string };
  description?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  narrow?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-x-[clamp(40px,6vw,112px)] gap-y-8 lg:grid-cols-[minmax(280px,26rem)_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-8 lg:sticky lg:top-[calc(var(--head)+1.5rem)]">
        <div className="flex flex-col gap-4">
          <div className="flex gap-2 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
            {parent && (
              <>
                <Link href={parent.href} className="rounded-sm transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ink/25">
                  {parent.label}
                </Link>
                <span aria-hidden>/</span>
              </>
            )}
            <h1 className={cn(parent && "text-ink")}>{title}</h1>
          </div>
          {description && (
            <div className="max-w-[26ch] text-[1.625rem] leading-tight tracking-[-0.02em] text-pretty sm:max-lg:text-[2rem] sm:max-lg:leading-[1.2] min-[1400px]:text-[1.75rem]">
              {description}
            </div>
          )}
          {actions && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {actions}
            </div>
          )}
        </div>
        {aside}
      </aside>
      <div className={cn("min-w-0", narrow && "max-w-210")}>{children}</div>
    </div>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="surface-soft flex min-h-48 items-center justify-center px-6 text-center text-[16px] text-muted-foreground">
      {children}
    </div>
  );
}
