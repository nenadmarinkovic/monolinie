import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AttachedFiles } from "@/components/portal/attached-files";
import { MarkSeen } from "@/components/portal/mark-seen";
import { NewRequest } from "@/components/portal/new-request";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { RequestStatusSelect } from "@/components/portal/project-controls";
import { RequestBadge } from "@/components/portal/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { formatDate } from "@/lib/project-meta";
import { getRequests } from "@/lib/projects";
import { REQUESTS } from "@/text/portal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(REQUESTS)).title} · Monolinie` };
}

export default async function RequestsPage() {
  const t = await getText(REQUESTS);

  return (
    <PortalPage
      title={t.title}
      description={t.description}
      actions={
        <Suspense>
          <ClientAction />
        </Suspense>
      }
    >
      <Suspense fallback={<Skeleton className="h-60 rounded-[20px]" />}>
        <Requests />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction() {
  const { user, projects } = await getRequests();
  return user.role === "CLIENT" && projects.length > 0 ? <NewRequest projects={projects} /> : null;
}

async function Requests() {
  const { user, projects, requests, latest } = await getRequests();
  const admin = user.role === "ADMIN";
  const lang = await getLang();
  const t = REQUESTS[lang];

  if (requests.length === 0) {
    return <EmptyState>{admin || projects.length > 0 ? t.empty : t.emptyNoProject}</EmptyState>;
  }

  return (
    <Card className="py-6">
      <MarkSeen section="REQUESTS" latest={latest} />
      <CardContent className="px-6">
        <ul className="-my-4 flex flex-col divide-y divide-border">
          {requests.map((request) => (
            <li key={request.id} className="flex flex-col items-start gap-3 py-4 sm:flex-row sm:justify-between sm:gap-6">
              <div className="min-w-0">
                <h2 className="text-[16px] font-medium wrap-anywhere sm:text-[17px]">{request.title}</h2>
                {request.description && (
                  <p className="mt-1 max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">{request.description}</p>
                )}
                <AttachedFiles files={request.files} className="mt-3 mb-3" />
                <p className="mt-1.5 text-[15px] text-muted-foreground">
                  <Link
                    href={`/portal/projects/${request.project.id}`}
                    className="rounded-sm text-foreground transition-colors outline-none hover:text-muted-foreground focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {request.project.name}
                  </Link>
                  {admin && ` · ${request.project.client.company ?? request.project.client.name}`}
                  {" · "}
                  <span className="whitespace-nowrap">{formatDate(request.createdAt, lang)}</span>
                </p>
              </div>
              {admin ? <RequestStatusSelect requestId={request.id} title={request.title} status={request.status} /> : <RequestBadge status={request.status} className="shrink-0" />}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
