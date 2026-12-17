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
  return (
    <AccordionPrimitive.Content
      forceMount
      data-slot="accordion-content"
      className="group/accordion-content grid transition-[grid-template-rows,visibility] duration-450 ease-(--ease-glide) data-closed:invisible data-closed:grid-rows-[0fr] data-open:grid-rows-[1fr] motion-reduce:transition-none"
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "transition-[opacity,translate] duration-450 ease-(--ease-glide) group-data-closed/accordion-content:-translate-y-1 group-data-closed/accordion-content:opacity-0 group-data-closed/accordion-content:duration-200 group-data-open/accordion-content:delay-75 motion-reduce:transition-none",
            className
          )}
        >
          {children}
        </div>
      </div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
