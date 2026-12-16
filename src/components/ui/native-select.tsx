import * as React from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"
import { cn } from "cn"

function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div data-slot="native-select-wrapper" className="group/native-select relative w-full has-[select:disabled]:opacity-100">
      <select
        data-slot="native-select"
        className={cn(
          "h-10 w-full min-w-0 cursor-pointer appearance-none rounded-[10px] border border-border bg-card pr-10 pl-3.5 text-base text-foreground transition-[border-color,box-shadow,background-color] duration-200 ease-out outline-none hover:border-input focus-visible:border-foreground/45 focus-visible:ring-4 focus-visible:ring-foreground/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/12 md:text-sm motion-reduce:transition-none",
          className
        )}
        {...props}
      />
      <HugeiconsIcon
        icon={ArrowDown01Icon}
        strokeWidth={1.8}
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  )
}

export { NativeSelect }
