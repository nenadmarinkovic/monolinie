import { Badge } from "@/components/ui/badge";
import type { ProjectStatus, RequestStatus } from "@/generated/prisma/enums";
import { REQUEST, STATUS } from "@/lib/project-meta";
import { cn } from "cn";

function Pill({ label, className }: { label: string; className?: string }) {
  return (
    <Badge className={cn("h-6 gap-1.5 px-2.5", className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}

export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return <Pill label={STATUS[status].label} className={cn(STATUS[status].className, className)} />;
}

export function RequestBadge({ status, className }: { status: RequestStatus; className?: string }) {
  return <Pill label={REQUEST[status].label} className={cn(REQUEST[status].className, className)} />;
}
