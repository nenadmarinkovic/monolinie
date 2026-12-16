import { PageHeader } from "@/components/portal/page-header";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: LayoutProps<"/portal/settings">) {
  return (
    <>
      <PageHeader title="Settings" description="Manage your account and preferences." />
      <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:gap-12">
        <aside className="shrink-0 lg:w-52">
          <SettingsNav />
        </aside>
        <div className="min-w-0 flex-1 lg:max-w-xl">{children}</div>
      </div>
    </>
  );
}
