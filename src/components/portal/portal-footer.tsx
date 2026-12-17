import { getCurrentYear } from "@/components/footer";
import { getText } from "@/lib/lang";
import { PORTAL } from "@/text/portal";

export async function PortalFooter() {
  return (
    <footer className="px-edge py-6 text-center text-[14px] text-muted-foreground">
      {(await getText(PORTAL)).footer} © {await getCurrentYear()}
    </footer>
  );
}
