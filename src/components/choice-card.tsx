import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "cn";

export const RADIO_COVER =
  "absolute inset-0 aspect-auto size-full cursor-pointer rounded-[inherit] border-0 bg-transparent after:hidden focus-visible:ring-0 data-checked:bg-transparent dark:bg-transparent dark:data-checked:bg-transparent *:data-[slot=radio-group-indicator]:hidden";

export function ChoiceCard({
  icon,
  label,
  summary,
  compact,
  className,
  tickClassName,
  ...item
}: React.ComponentProps<typeof RadioGroupItem> & {
  icon?: IconSvgElement;
  label: string;
  summary?: string;
  compact?: boolean;
  tickClassName?: string;
}) {
  return (
    <Label
      className={cn(
        "group/tile relative flex cursor-pointer flex-col items-stretch gap-5 rounded-[20px] bg-tile p-5 text-[16px] leading-normal font-normal shadow-[inset_0_0_0_1px_var(--hair)] transition-[box-shadow,background-color,color,translate,scale] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] select-none hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--ink)] active:scale-98 active:duration-75 has-focus-visible:ring-3 has-focus-visible:ring-ink/25 has-data-checked:bg-ink/4 has-data-checked:shadow-[inset_0_0_0_1.5px_var(--ink)] has-data-checked:hover:translate-y-0 motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
        compact && "gap-4 rounded-2xl p-4 active:scale-97",
        className,
      )}
    >
      <RadioGroupItem className={RADIO_COVER} {...item} />
      <span
        aria-hidden
        className={cn(
          "pointer-events-none absolute top-4 right-4 flex size-6 items-center justify-center rounded-full text-ground shadow-[inset_0_0_0_1.5px_var(--hair)] transition-[background-color,box-shadow] duration-200 group-hover/tile:shadow-[inset_0_0_0_1.5px_var(--ink)] group-has-data-checked/tile:bg-ink group-has-data-checked/tile:shadow-none",
          compact && "size-5",
          tickClassName,
        )}
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          size={compact ? 12 : 14}
          strokeWidth={2.4}
          className="scale-50 opacity-0 transition-[opacity,scale] duration-200 ease-[cubic-bezier(.2,.8,.2,1)] group-has-data-checked/tile:scale-100 group-has-data-checked/tile:opacity-100"
        />
      </span>
      {icon && (
        <HugeiconsIcon
          icon={icon}
          size={compact ? 20 : 26}
          strokeWidth={1.5}
          aria-hidden
          className="text-muted-foreground transition-colors group-has-data-checked/tile:text-ink"
        />
      )}
      <span>
        <span className={cn("block font-medium", compact ? "text-[16px] leading-5" : "text-[18px]")}>{label}</span>
        {summary && (
          <span className={cn("mt-1 block text-muted-foreground", compact ? "text-[14px] leading-snug" : "pr-6 text-[15px] leading-snug")}>{summary}</span>
        )}
      </span>
    </Label>
  );
}
