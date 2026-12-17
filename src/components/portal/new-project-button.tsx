import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { getText } from "@/lib/lang";
import { PORTAL } from "@/text/portal";

export async function NewProjectButton({ variant = "default" }: { variant?: "default" | "outline" }) {
  const t = await getText(PORTAL);
  return (
    <Button variant={variant} asChild>
      <Link href="/portal/projects/new">
        <HugeiconsIcon icon={Add01Icon} strokeWidth={1.8} data-icon="inline-start" />
        {t.newProject}
      </Link>
    </Button>
  );
}
