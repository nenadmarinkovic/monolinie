"use client";

import { useEffect, useTransition } from "react";
import type { NotificationKind } from "@/generated/prisma/enums";
import { readAllNotifications, readKinds, readProjectNotifications } from "@/lib/notification-actions";

export function ReadProject({ projectId }: { projectId: string }) {
  useEffect(() => {
    readProjectNotifications(projectId).catch(() => {});
  }, [projectId]);
  return null;
}

export function ReadKinds({ kinds, when }: { kinds: NotificationKind[]; when: boolean }) {
  const key = kinds.join();
  useEffect(() => {
    if (when) readKinds(key.split(",") as NotificationKind[]).catch(() => {});
  }, [key, when]);
  return null;
}

export function ReadAll({ label }: { label: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(() => readAllNotifications().catch(() => {}))}
      className="cursor-pointer rounded-sm text-[15px] font-normal text-muted-foreground transition-[color,scale] duration-200 outline-none active:scale-97 active:duration-75 motion-reduce:active:scale-100 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50"
    >
      {label}
    </button>
  );
}
