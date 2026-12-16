import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-10 w-full min-w-0 rounded-[10px] border border-border bg-card px-3.5 text-base text-foreground transition-[border-color,box-shadow,background-color] duration-200 ease-out outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground/60 hover:border-input focus-visible:border-foreground/45 focus-visible:ring-4 focus-visible:ring-foreground/8 disabled:pointer-events-none disabled:cursor-not-allowed disabled:border-transparent disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive aria-invalid:ring-4 aria-invalid:ring-destructive/12 md:text-[15px] motion-reduce:transition-none",
        className
      )}
      {...props}
    />
  )
}

export { Input }
