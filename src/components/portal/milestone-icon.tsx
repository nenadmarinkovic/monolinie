import { HugeiconsIcon } from "@hugeicons/react";
import { CheckmarkCircle02Icon, CircleIcon, Loading03Icon } from "@hugeicons/core-free-icons";
import type { MilestoneStatus } from "@/generated/prisma/enums";
import { cn } from "cn";

const ICON: Record<MilestoneStatus, { icon: typeof CircleIcon; className: string }> = {
  DONE: { icon: CheckmarkCircle02Icon, className: "text-foreground" },
  IN_PROGRESS: { icon: Loading03Icon, className: "text-foreground" },
  UPCOMING: { icon: CircleIcon, className: "text-muted-foreground/60" },
};

export function MilestoneIcon({ status, className }: { status: MilestoneStatus; className?: string }) {
  const { icon, className: tone } = ICON[status];
  return <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden className={cn("size-6 shrink-0", tone, className)} />;
}
