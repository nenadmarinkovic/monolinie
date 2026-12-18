"use client";

import { useText } from "@/components/lang-provider";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";
import { PROBLEM } from "@/text/common";

export default function PortalError({ retry }: { error: unknown; retry: () => void }) {
  const t = useText(PROBLEM);

  return (
    <PortalPage title={t.label} description={t.heading} actions={<Button onClick={() => retry()}>{t.retry}</Button>}>
      <EmptyState icon={Alert02Icon}>{t.portalDetail}</EmptyState>
    </PortalPage>
  );
}
