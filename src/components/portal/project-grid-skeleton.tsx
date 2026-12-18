"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ProjectCardSkeleton } from "@/components/portal/skeletons";

const KEY = "monolinie:projects";
const FALLBACK = 2;

function subscribe() {
  return () => {};
}

function stored() {
  const value = Number(window.localStorage.getItem(KEY));
  return Number.isInteger(value) && value >= 0 && window.localStorage.getItem(KEY) !== null ? value : FALLBACK;
}

export function ProjectGridSkeleton() {
  const count = useSyncExternalStore(subscribe, stored, () => FALLBACK);
  if (count === 0) return null;
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
      {Array.from({ length: Math.min(count, 8) }, (_, i) => (
        <ProjectCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function RememberProjects({ count }: { count: number }) {
  useEffect(() => {
    window.localStorage.setItem(KEY, String(count));
  }, [count]);
  return null;
}
