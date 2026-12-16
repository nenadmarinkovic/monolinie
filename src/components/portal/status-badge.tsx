import { Badge } from "@/components/ui/badge";
import type { ProjectStatus } from "@/generated/prisma/enums";
import { STATUS } from "@/lib/project-meta";
import { cn } from "cn";

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  const { label, className: tone } = STATUS[status];
  return (
    <Badge className={cn("h-6 gap-1.5 px-2.5", tone, className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}
