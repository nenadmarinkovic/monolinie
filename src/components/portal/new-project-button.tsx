import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";

export function NewProjectButton({ variant = "default" }: { variant?: "default" | "outline" }) {
  return (
    <Button variant={variant} asChild>
      <Link href="/portal/projects/new">
        <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
        New project
      </Link>
    </Button>
  );
}
