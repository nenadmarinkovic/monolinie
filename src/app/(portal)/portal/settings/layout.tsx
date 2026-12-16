import { PageTransition } from "@/components/page-transition";
import { PortalPage } from "@/components/portal/page-header";
import { SettingsNav } from "@/components/settings/settings-nav";
import { SettingsTitle } from "@/components/settings/settings-title";

export default function SettingsLayout({ children }: LayoutProps<"/portal/settings">) {
  return (
    <PortalPage
      title={<SettingsTitle />}
      parent={{ href: "/portal/settings", label: "Settings" }}
      description="Manage your account, your sign-in and your preferences."
      aside={<SettingsNav />}
    >
      <PageTransition className="max-w-xl">{children}</PageTransition>
    </PortalPage>
  );
}
