import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AttachedFiles } from "@/components/portal/attached-files";
import { ReadKinds } from "@/components/portal/read-notifications";
import { NewRequest } from "@/components/portal/new-request";
import { RequestMenu } from "@/components/portal/request-menu";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { RequestStatusSelect } from "@/components/portal/project-controls";
import { PriorityBadge, RequestBadge } from "@/components/portal/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { formatDate } from "@/lib/project-meta";
import { getNotices } from "@/lib/notifications";
import { REQUEST_KINDS } from "@/lib/notification-text";
import { getRequests } from "@/lib/projects";
import { LABELS } from "@/text/labels";
import { PORTAL, PROJECT_REQUESTS, REQUESTS } from "@/text/portal";

const REQUEST_ORDER = ["OPEN", "IN_PROGRESS", "DONE"] as const;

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
  const [{ user, projects, requests }, notices, lang] = await Promise.all([getRequests(), getNotices(), getLang()]);
  const admin = user.role === "ADMIN";
  const fresh = new Set(notices.filter((notice) => REQUEST_KINDS.includes(notice.kind)).map((notice) => notice.targetId));
  const t = REQUESTS[lang];
  const p = PORTAL[lang];
  const labels = LABELS[lang].request;

  if (requests.length === 0) {
    return <EmptyState>{admin || projects.length > 0 ? t.empty : t.emptyNoProject}</EmptyState>;
  }

  const groups = REQUEST_ORDER.map((status) => ({ status, items: requests.filter((request) => request.status === status) })).filter(
    (group) => group.items.length > 0,
  );

  return (
    <div className="flex flex-col gap-10">
      <ReadKinds kinds={REQUEST_KINDS} when={fresh.size > 0} />
      {groups.map(({ status, items }) => (
        <section key={status} aria-labelledby={`requests-${status}`} className="flex flex-col gap-3">
          <h2 id={`requests-${status}`} className="flex items-center gap-2 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
            {labels[status]}
            <span className="tabular-nums">{items.length}</span>
          </h2>
          <ul className="flex flex-col gap-3">
            {items.map((request) => {
              return (
                <li key={request.id} id={`request-${request.id}`} className="scroll-mt-[calc(var(--head)+1.5rem)]">
                  <Card className="gap-4 py-5 transition-shadow duration-500 [:target>&]:ring-2 [:target>&]:ring-ring">
                    <CardContent className="flex flex-col gap-3 px-6">
                      <div className="flex items-start justify-between gap-4 sm:gap-6">
                        <h3 className="flex min-w-0 items-baseline gap-2 pt-0.5 text-[16px] font-medium wrap-anywhere sm:text-[17px]">
                          {fresh.has(request.id) && (
                            <>
                              <span aria-hidden className="size-2 shrink-0 translate-y-[-0.1em] rounded-full bg-[#5b84f1]" />
                              <span className="sr-only">{p.isNew}: </span>
                            </>
                          )}
                          {request.title}
                        </h3>
                        <div className="-mr-2 flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                          {request.priority !== "NORMAL" && <PriorityBadge priority={request.priority} />}
                          {admin ? (
                            <RequestStatusSelect requestId={request.id} title={request.title} status={request.status} />
                          ) : (
                            <RequestBadge status={request.status} className="shrink-0" />
                          )}
                          <RequestMenu request={{ id: request.id, title: request.title, description: request.description, priority: request.priority, files: request.files }} />
                        </div>
                      </div>
                      {request.description && (
                        <p className="max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">{request.description}</p>
                      )}
                      <AttachedFiles files={request.files} />
                      {request.reply && (
                        <div className="flex flex-col gap-1 rounded-2xl bg-(--wash) px-4 py-3">
                          <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{PROJECT_REQUESTS[lang].reply}</p>
                          <p className="max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line">{request.reply}</p>
                        </div>
                      )}
                      <div className="border-t border-border pt-3">
                        <p className="text-[15px] text-muted-foreground">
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
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
