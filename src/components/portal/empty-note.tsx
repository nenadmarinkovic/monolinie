import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

export type EmptyIcon = React.ComponentProps<typeof HugeiconsIcon>["icon"];

export function EmptyNote({ icon, children, className }: { icon: EmptyIcon; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center gap-3 py-4 text-center text-balance", className)}>
      <span className="flex size-10 items-center justify-center rounded-full text-muted-foreground shadow-[inset_0_0_0_1px_var(--hair-strong)]">
        <HugeiconsIcon icon={icon} strokeWidth={1.8} aria-hidden className="size-[18px]" />
      </span>
      <div className="text-[16px] text-muted-foreground">{children}</div>
    </div>
  );
}
