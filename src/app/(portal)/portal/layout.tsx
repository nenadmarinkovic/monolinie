import { Suspense } from "react";
import { cookies } from "next/headers";
import { AppSidebar } from "@/components/portal/app-sidebar";
import { PortalBreadcrumb } from "@/components/portal/portal-breadcrumb";
import { Separator } from "@/components/ui/separator";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { requireUser } from "@/lib/session";

export default function PortalLayout({ children, breadcrumb }: LayoutProps<"/portal">) {
  return (
    <Suspense fallback={<div className="min-h-svh bg-sidebar" />}>
      <PortalShell breadcrumb={breadcrumb}>{children}</PortalShell>
    </Suspense>
  );
}

async function PortalShell({ children, breadcrumb }: { children: React.ReactNode; breadcrumb: React.ReactNode }) {
  const [user, cookieStore] = await Promise.all([requireUser(), cookies()]);
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <TooltipProvider delayDuration={0}>
      <SidebarProvider defaultOpen={defaultOpen}>
        <AppSidebar user={{ name: user.name, email: user.email, image: user.image, role: user.role }} />
        <SidebarInset className="bg-card md:peer-data-[variant=inset]:shadow-none md:peer-data-[variant=inset]:ring-1 md:peer-data-[variant=inset]:ring-border">
          <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-4">
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
            <Suspense fallback={<PortalBreadcrumb />}>{breadcrumb}</Suspense>
          </header>
          <div className="flex-1 p-6 md:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
