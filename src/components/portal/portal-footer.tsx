import { getCurrentYear } from "@/components/footer";

export async function PortalFooter() {
  return (
    <footer className="px-edge py-6 text-center text-[13px] text-muted-foreground">
      Monolinie Portal © {await getCurrentYear()}
    </footer>
  );
}
