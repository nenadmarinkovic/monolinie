import Link from "next/link";
import { getCurrentYear } from "@/components/footer";
import { getText } from "@/lib/lang";
import { HOW, PORTAL } from "@/text/portal";

export async function PortalFooter() {
  return (
    <footer className="px-edge py-6 text-center text-[14px] text-muted-foreground">
      {(await getText(PORTAL)).footer} © {await getCurrentYear()}
      <span aria-hidden className="mx-2">
        ·
      </span>
      <Link href="/portal/how-it-works" className="rounded-sm transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
        {(await getText(HOW)).title}
      </Link>
    </footer>
  );
}
