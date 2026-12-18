"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { HugeiconsIcon } from "@hugeicons/react"
import { CheckmarkCircle02Icon, InformationCircleIcon, Alert02Icon, MultiplicationSignCircleIcon, Loading03Icon } from "@hugeicons/core-free-icons"
import { cn } from "cn"

function Badge({ spin, icon }: { spin?: boolean; icon: typeof CheckmarkCircle02Icon }) {
  return (
    <span className="flex size-9 items-center justify-center rounded-full bg-(--wash) text-ink">
      <HugeiconsIcon icon={icon} strokeWidth={1.8} className={cn("size-5", spin && "animate-spin")} />
    </span>
  )
}

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: <Badge icon={CheckmarkCircle02Icon} />,
        info: <Badge icon={InformationCircleIcon} />,
        warning: <Badge icon={Alert02Icon} />,
        error: <Badge icon={MultiplicationSignCircleIcon} />,
        loading: <Badge icon={Loading03Icon} spin />,
      }}
      style={
        {
          "--width": "380px",
          "--normal-bg": "var(--tile)",
          "--normal-text": "var(--ink)",
          "--normal-border": "var(--hair)",
          "--border-radius": "20px",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !items-center !gap-3.5 !rounded-[20px] !border-0 !bg-tile !py-3.5 !pr-5 !pl-3.5 !font-sans !text-ink !shadow-[inset_0_0_0_1px_var(--hair),0_14px_36px_-14px_rgba(11,16,32,0.22)] dark:!shadow-[inset_0_0_0_1px_var(--hair),0_18px_44px_-14px_rgba(0,0,0,0.7)]",
          icon: "!m-0 !size-auto",
          title: "!text-[16px] !leading-snug !font-medium",
          description: "!mt-0.5 !text-[15px] !leading-snug !text-muted-foreground",
          actionButton: "!h-8 !rounded-full !px-3.5 !text-[14px] !font-medium",
          cancelButton: "!h-8 !rounded-full !px-3.5 !text-[14px]",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
