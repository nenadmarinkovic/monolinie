import { PageTransition } from "@/components/page-transition";
import { PortalPage } from "@/components/portal/page-header";
import { SettingsNav } from "@/components/settings/settings-nav";
import { SettingsTitle } from "@/components/settings/settings-title";
import { getText } from "@/lib/lang";
import { SETTINGS } from "@/text/settings";

export default async function SettingsLayout({ children }: LayoutProps<"/[lang]/portal/settings">) {
  const t = await getText(SETTINGS);

  return (
    <PortalPage
      title={<SettingsTitle />}
      parent={{ href: "/portal/settings", label: t.title }}
      description={t.description}
      aside={<SettingsNav />}
      asideLeft
    >
      <PageTransition className="max-w-xl">{children}</PageTransition>
    </PortalPage>
  );
}
