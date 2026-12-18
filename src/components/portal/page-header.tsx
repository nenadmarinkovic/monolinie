import Link from "next/link";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@/components/ui/breadcrumb";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyNote, type EmptyIcon } from "@/components/portal/empty-note";
import { cn } from "cn";

export function PortalPage({
  title,
  parent,
  description,
  actions,
  aside,
  narrow,
  asideFirst,
  split,
  asideLeft,
  descriptionClassName,
  children,
}: {
  title: React.ReactNode;
  parent?: { href: string; label: string };
  description?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  narrow?: boolean;
  asideFirst?: boolean;
  split?: boolean;
  asideLeft?: boolean;
  descriptionClassName?: string;
  children: React.ReactNode;
}) {
  const crumbs = (
    <Breadcrumb>
      <BreadcrumbList>
        {parent && (
          <>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={parent.href}>{parent.label}</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
          </>
        )}
        <BreadcrumbItem aria-current="page">
          <h1 className={cn(parent && "text-ink")}>{title}</h1>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );

  if (split) {
    return (
      <div className="grid items-start gap-x-[clamp(40px,6vw,112px)] gap-y-8 lg:grid-cols-[minmax(280px,24rem)_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col gap-10 lg:sticky lg:top-[calc(var(--head)+1.5rem)]">
          <div className="flex flex-col gap-4">
            {crumbs}
            {description && (
              <div className="max-w-[24ch] text-[1.75rem] leading-tight tracking-[-0.02em] text-pretty sm:max-lg:text-[2rem]">{description}</div>
            )}
            {actions && <div className="mt-2 flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
          {aside}
        </aside>
        <div className="min-w-0 max-w-[48rem]">{children}</div>
      </div>
    );
  }

  const content = narrow ? <div className="max-w-210">{children}</div> : children;

  const body =
    aside && asideLeft ? (
      <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(300px,26rem)_minmax(0,1fr)] xl:gap-x-10">
        <aside className="flex min-w-0 flex-col gap-6">{aside}</aside>
        <div className="min-w-0">{content}</div>
      </div>
    ) : aside ? (
      <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,26rem)] xl:gap-x-10">
        {asideFirst && <aside className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-1">{aside}</aside>}
        <div className="min-w-0 lg:col-start-1 lg:row-start-1">{content}</div>
        {!asideFirst && <aside className="flex min-w-0 flex-col gap-6">{aside}</aside>}
      </div>
    ) : (
      content
    );

  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <header className="flex flex-col gap-x-10 gap-y-5 md:flex-row md:items-start md:justify-between">
        <div className="flex min-w-0 flex-col gap-4">
          {crumbs}
          {description && (
            <div className={cn("max-w-[30ch] text-[1.75rem] leading-tight tracking-[-0.02em] text-pretty sm:text-[2rem] md:min-h-[2lh]", descriptionClassName)}>{description}</div>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </header>
      {body}
    </div>
  );
}

export function EmptyState({ icon, children }: { icon: EmptyIcon; children: React.ReactNode }) {
  return (
    <Card className="gap-0 py-8">
      <CardContent className="px-6">
        <EmptyNote icon={icon} className="[&>div]:text-[17px] [&>span]:size-11">
          {children}
        </EmptyNote>
      </CardContent>
    </Card>
  );
}
