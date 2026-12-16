import { PageTransition } from "@/components/page-transition";
import { PortalPage } from "@/components/portal/page-header";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: LayoutProps<"/portal/settings">) {
  return (
    <PortalPage title="Settings" description="Manage your account and preferences." aside={<SettingsNav />}>
      <PageTransition className="max-w-xl">{children}</PageTransition>
    </PortalPage>
  );
}
