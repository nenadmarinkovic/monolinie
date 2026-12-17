"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";
import { useLang } from "@/components/lang-provider";
import { sitePath } from "@/lib/i18n";

export function HomeLink({ onClick, ...props }: Omit<ComponentProps<typeof Link>, "href">) {
  const pathname = usePathname();
  const home = sitePath(useLang(), "/");

  return (
    <Link
      href={home}
      onClick={(event) => {
        onClick?.(event);
        if (pathname !== home || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        window.scrollTo({ top: 0 });
        if (window.location.hash) history.replaceState(history.state, "", home);
      }}
      {...props}
    />
  );
}
