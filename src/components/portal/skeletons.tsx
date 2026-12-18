import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

export function SkeletonCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div aria-hidden className={cn("surface-card flex flex-col rounded-[20px]", className)}>
      {children}
    </div>
  );
}

function Line({ className }: { className?: string }) {
  return <Skeleton className={cn("h-3.5 rounded-full", className)} />;
}

function Pill({ className }: { className?: string }) {
  return <Skeleton className={cn("h-6 w-24 rounded-full", className)} />;
}

export function ProjectCardSkeleton() {
  return (
    <SkeletonCard className="p-7">
      <div className="flex items-center justify-between gap-4">
        <Line className="h-3 w-36" />
        <Pill />
      </div>
      <Skeleton className="mt-5 h-7 w-3/5 rounded-full" />
      <Line className="mt-5 w-full" />
      <Line className="mt-2.5 w-4/5" />
      <div className="mt-8 flex items-center gap-3.5">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Line className="h-3 w-28" />
          <Line className="h-4 w-40" />
        </div>
      </div>
      <div className="mt-7 flex items-center justify-between">
        <Line className="w-28" />
        <Line className="w-32" />
      </div>
      <Skeleton className="mt-4 h-1 w-full rounded-full" />
    </SkeletonCard>
  );
}

export function RequestCardSkeleton({ priority }: { priority?: boolean }) {
  return (
    <SkeletonCard className="px-6 py-6 sm:px-7">
      <div className="flex items-center justify-between gap-4">
        <Line className="h-3 w-56 max-w-[60%]" />
        <Pill className="w-20" />
      </div>
      <Skeleton className="mt-4 h-5 w-2/5 rounded-full" />
      <Line className="mt-3 w-3/5" />
      {priority && <Pill className="mt-5 w-28" />}
    </SkeletonCard>
  );
}

export function SectionSkeleton({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <SkeletonCard className={cn("gap-5 p-6", className)}>
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-28 rounded-full" />
        <Line className="w-20" />
      </div>
      <div className="flex flex-col gap-4">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center justify-between gap-6">
            <Line className={cn("h-4", i % 2 ? "w-1/3" : "w-1/2")} />
            <Line className="w-20" />
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}

export function DetailsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <SkeletonCard className="px-5 py-2">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex min-h-13 items-center justify-between gap-6 border-border not-last:border-b">
          <Line className="w-20" />
          <Line className={i === 0 ? "h-6 w-24" : "w-28"} />
        </div>
      ))}
    </SkeletonCard>
  );
}

export function ActivitySkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <SkeletonCard className="gap-5 p-5">
      <Line className="h-4 w-20" />
      <div className="flex flex-col gap-5">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex gap-4">
            <Skeleton className="mt-1 size-2 shrink-0 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Line className={i % 2 ? "w-2/3" : "w-4/5"} />
              <Line className="h-3 w-20" />
            </div>
          </div>
        ))}
      </div>
    </SkeletonCard>
  );
}

export function StageSkeleton() {
  return (
    <SkeletonCard className="gap-6 p-6">
      <div className="grid grid-cols-5 gap-4 px-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="flex flex-col items-center gap-2.5">
            <Skeleton className="h-7 w-5 rounded-md" />
            <Line className="h-3 w-12" />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2.5">
        <Line className="h-3 w-28" />
        <Skeleton className="h-5 w-1/2 rounded-full" />
        <Line className="w-2/3" />
      </div>
    </SkeletonCard>
  );
}

export function HeaderSkeleton({ actions = 0, title = true }: { actions?: number; title?: boolean }) {
  return (
    <div aria-hidden className="flex flex-col gap-4">
      <Line className="h-3 w-28" />
      {title && <Skeleton className="h-8 w-4/5 rounded-full" />}
      {actions > 0 && (
        <div className="mt-2 flex gap-2">
          {Array.from({ length: actions }, (_, i) => (
            <Skeleton key={i} className="h-8 w-28 rounded-full" />
          ))}
        </div>
      )}
    </div>
  );
}
