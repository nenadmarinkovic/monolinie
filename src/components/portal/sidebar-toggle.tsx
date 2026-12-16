"use client";

import { Hint } from "@/components/hint";
import { SidebarTrigger, useSidebar } from "@/components/ui/sidebar";

export function SidebarToggle() {
  const { state, isMobile } = useSidebar();
  const label = isMobile ? "Open menu" : state === "expanded" ? "Collapse sidebar" : "Expand sidebar";
  return (
    <Hint label={label} shortcut={isMobile ? undefined : "B"} side="bottom">
      <SidebarTrigger className="-ml-1" aria-label={label} />
    </Hint>
  );
}
