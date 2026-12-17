"use client";

import { useEffect } from "react";
import type { SeenSection } from "@/generated/prisma/enums";
import { markSeen } from "@/lib/seen-actions";

export function MarkSeen({ section, latest }: { section: SeenSection; latest: number | null }) {
  useEffect(() => {
    if (latest) markSeen(section, latest).catch(() => {});
  }, [section, latest]);
  return null;
}
