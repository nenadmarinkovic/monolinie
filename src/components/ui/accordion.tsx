"use client"

import * as React from "react"
import { cn } from "cn"
import { Accordion as AccordionPrimitive } from "radix-ui"

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  )
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn(className)}
      {...props}
    />
  )
}

function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header asChild>
      <h4 className="flex">
        <AccordionPrimitive.Trigger
          data-slot="accordion-trigger"
          className={cn(
            "flex w-full flex-1 items-center justify-between rounded-lg py-3 text-left outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-3 focus-visible:ring-ink/25 disabled:pointer-events-none disabled:opacity-50",
            className
          )}
          {...props}
        >
          {children}
        </AccordionPrimitive.Trigger>
      </h4>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  const inner = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    const body = inner.current
    const box = body?.parentElement
    if (!body || !box) return
    const size = new ResizeObserver(() => box.style.setProperty("--accordion-height", `${body.offsetHeight}px`))
    size.observe(body)
    return () => size.disconnect()
  }, [])

  return (
    <AccordionPrimitive.Content
      forceMount
      data-slot="accordion-content"
      className="group/accordion-content accordion-content overflow-hidden data-closed:invisible data-closed:h-0"
      {...props}
    >
      <div
        ref={inner}
        className={cn(
          "transition-[opacity,translate] duration-500 ease-(--ease-glide) group-data-closed/accordion-content:-translate-y-1.5 group-data-closed/accordion-content:opacity-0 group-data-closed/accordion-content:duration-200 group-data-open/accordion-content:delay-100 motion-reduce:transition-none",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
