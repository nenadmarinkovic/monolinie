"use client";

import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { HelpCircleIcon } from "@hugeicons/core-free-icons";
import { Hint } from "@/components/hint";
import { useText } from "@/components/lang-provider";
import { Button } from "@/components/ui/button";
import { HOW } from "@/text/portal";

export function HelpLink() {
  const label = useText(HOW).title;
  return (
    <Hint label={label}>
      <Button variant="ghost" size="icon" asChild className="size-9 border-0 hover:bg-ink/7 focus-visible:ring-3 focus-visible:ring-ink/25">
        <Link href="/portal/how-it-works" aria-label={label}>
          <HugeiconsIcon icon={HelpCircleIcon} strokeWidth={1.8} aria-hidden className="size-5" />
        </Link>
      </Button>
    </Hint>
  );
}
