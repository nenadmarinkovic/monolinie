import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { cn } from "cn";

export function ChoiceCard({
  icon,
  label,
  summary,
  compact,
  className,
  tickClassName,
  ...input
}: Omit<React.ComponentProps<"input">, "type"> & {
  icon?: IconSvgElement;
  label: string;
  summary?: string;
  compact?: boolean;
  tickClassName?: string;
}) {
  return (
    <label
      className={cn(
        "group/tile relative flex cursor-pointer flex-col gap-5 rounded-[20px] bg-tile p-5 shadow-[inset_0_0_0_1px_var(--hair)] transition-[box-shadow,background-color,color,translate] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] select-none hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--ink)] has-checked:bg-ink/4 has-checked:shadow-[inset_0_0_0_1.5px_var(--ink)] has-checked:hover:translate-y-0 has-focus-visible:ring-3 has-focus-visible:ring-ink/25 motion-reduce:hover:translate-y-0",
        compact && "gap-4 rounded-2xl p-4",
        className,
      )}
    >
      <input type="radio" className="absolute inset-0 cursor-pointer appearance-none rounded-[inherit] outline-none" {...input} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-4 right-4 flex size-6 items-center justify-center rounded-full text-ground shadow-[inset_0_0_0_1.5px_var(--hair)] transition-[background-color,box-shadow] duration-200 group-hover/tile:shadow-[inset_0_0_0_1.5px_var(--ink)] group-has-checked/tile:bg-ink group-has-checked/tile:shadow-none",
          compact && "size-5",
          tickClassName,
        )}
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          size={compact ? 12 : 14}
          strokeWidth={2.4}
          className="scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] group-has-checked/tile:scale-100 group-has-checked/tile:opacity-100"
        />
      </span>
      {icon && (
        <HugeiconsIcon
          icon={icon}
          size={compact ? 20 : 26}
          strokeWidth={1.5}
          aria-hidden
          className="text-muted-foreground transition-colors group-has-checked/tile:text-ink"
        />
      )}
      <span>
        <span className={cn("block font-medium", compact ? "text-[16px] leading-5" : "text-[18px]")}>{label}</span>
        {summary && (
          <span className={cn("mt-1 block text-muted-foreground", compact ? "text-[14px] leading-snug" : "pr-6 text-[15px] leading-snug")}>{summary}</span>
        )}
      </span>
    </label>
  );
}
