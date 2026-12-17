"use client";

import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Button } from "@/components/ui/button";

export default function PortalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PortalPage title="Error" description="Something went wrong." actions={<Button onClick={() => retry()}>Try again</Button>}>
      <EmptyState>This page couldn’t be loaded. Try again, or come back in a few minutes.</EmptyState>
    </PortalPage>
  );
}
