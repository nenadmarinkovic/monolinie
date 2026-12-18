"use client";

import { useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { useLang, useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { LABELS } from "@/text/labels";
import { REQUESTS } from "@/text/portal";
import { cn } from "cn";

export type RequestFilter = { project: string | null; status: string | null; priority: string | null };

const STATUSES = ["OPEN", "IN_PROGRESS", "DONE"] as const;
const PRIORITIES = ["HIGH", "NORMAL", "LOW"] as const;
const ALL = "all";

function href(filter: RequestFilter) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `/portal/requests?${query}` : "/portal/requests";
}

export function RequestFilters({ projects, current, stacked }: { projects: { id: string; name: string }[]; current: RequestFilter; stacked?: boolean }) {
  const t = useText(REQUESTS);
  const labels = LABELS[useLang()];
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function set(key: keyof RequestFilter, value: string) {
    startTransition(() => router.push(href({ ...current, [key]: value === ALL ? null : value }), { scroll: false }));
  }

  const facets = [
    ...(projects.length > 1
      ? [{ key: "project" as const, label: t.project, all: t.allProjects, options: projects.map((project) => ({ value: project.id, label: project.name })) }]
      : []),
    { key: "status" as const, label: t.status, all: t.anyStatus, options: STATUSES.map((value) => ({ value, label: labels.request[value] })) },
    { key: "priority" as const, label: t.priority, all: t.anyPriority, options: PRIORITIES.map((value) => ({ value, label: labels.priority[value] })) },
  ];
  const active = Object.values(current).some(Boolean);

  return (
    <div role="group" aria-label={t.filters} aria-busy={pending} className={stacked ? "flex flex-col gap-2" : "flex flex-wrap items-center gap-2"}>
      {facets.map((facet) => {
        const value = current[facet.key];
        const chosen = facet.options.find((option) => option.value === value);
        return (
          <DropdownMenu key={facet.key} modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`${facet.label}: ${chosen?.label ?? facet.all}`}
                className={cn(
                  "gap-1.5 rounded-full px-3.5 text-[15px] font-normal",
                  stacked ? "h-10 w-full justify-between px-4" : "max-w-64",
                  chosen ? "bg-ink/7 font-medium text-foreground hover:bg-ink/10" : "text-muted-foreground shadow-[inset_0_0_0_1px_var(--hair)] hover:text-foreground",
                )}
              >
                {stacked ? (
                  <>
                    <span className="shrink-0 font-normal text-muted-foreground">{facet.label}</span>
                    <span className="ml-auto truncate">{chosen?.label ?? facet.all}</span>
                  </>
                ) : (
                  <>
                    {chosen && facet.key !== "project" && <span className="font-normal text-muted-foreground">{facet.label}:</span>}
                    <span className="truncate">{chosen?.label ?? facet.label}</span>
                  </>
                )}
                <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={1.8} aria-hidden className="size-3.5 shrink-0 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align={stacked ? "end" : "start"} className="w-56">
              <DropdownMenuRadioGroup value={value ?? ALL} onValueChange={(next) => set(facet.key, next)}>
                <DropdownMenuRadioItem value={ALL}>{facet.all}</DropdownMenuRadioItem>
                {facet.options.map((option) => (
                  <DropdownMenuRadioItem key={option.value} value={option.value}>
                    <span className="truncate">{option.label}</span>
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        );
      })}
      {active && (
        <Link
          href="/portal/requests"
          scroll={false}
          className={cn("rounded-sm text-[15px] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring", stacked ? "mt-2 self-start" : "ml-1")}
        >
          {t.clearFilters}
        </Link>
      )}
    </div>
  );
}
