import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterHorizontalIcon, Task01Icon } from "@hugeicons/core-free-icons";
import { AttachedFiles } from "@/components/portal/attached-files";
import { ReadKinds } from "@/components/portal/read-notifications";
import { NewRequest } from "@/components/portal/new-request";
import { RequestFilters } from "@/components/portal/request-filters";
import { RequestMenu } from "@/components/portal/request-menu";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { RequestStatusSelect } from "@/components/portal/project-controls";
import { PriorityBadge, RequestBadge } from "@/components/portal/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { RequestCardSkeleton } from "@/components/portal/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { formatDate } from "@/lib/project-meta";
import { getNotices } from "@/lib/notifications";
import { REQUEST_KINDS } from "@/lib/notification-text";
import { getRequests } from "@/lib/projects";
import { LABELS } from "@/text/labels";
import { PORTAL, PROJECT_REQUESTS, REQUESTS } from "@/text/portal";
import { cn } from "cn";

const REQUEST_ORDER = ["OPEN", "IN_PROGRESS", "DONE"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(REQUESTS)).title} · Monolinie` };
}

type Search = PageProps<"/[lang]/portal/requests">["searchParams"];

async function chosen(searchParams: Search) {
  const { project } = await searchParams;
  return typeof project === "string" ? project : null;
}

async function filters(searchParams: Search) {
  const { status, priority } = await searchParams;
  return {
    status: typeof status === "string" && (REQUEST_ORDER as readonly string[]).includes(status) ? status : null,
    priority: typeof priority === "string" && ["HIGH", "NORMAL", "LOW"].includes(priority) ? priority : null,
  };
}

export default async function RequestsPage({ searchParams }: PageProps<"/[lang]/portal/requests">) {
  const t = await getText(REQUESTS);

  return (
    <PortalPage
      title={t.title}
      description={t.description}
      actions={
        <Suspense>
          <ClientAction searchParams={searchParams} />
        </Suspense>
      }
    >
      <Suspense fallback={<RequestsSkeleton />}>
        <Requests searchParams={searchParams} />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction({ searchParams }: { searchParams: Search }) {
  const [{ user, projects }, project] = await Promise.all([getRequests(), chosen(searchParams)]);
  const only = projects.filter((item) => item.id === project);
  return user.role === "CLIENT" && projects.length > 0 ? <NewRequest projects={only.length ? only : projects} /> : null;
}

async function Requests({ searchParams }: { searchParams: Search }) {
  const [{ user, projects, requests: all }, notices, lang, wanted, { status, priority }] = await Promise.all([
    getRequests(),
    getNotices(),
    getLang(),
    chosen(searchParams),
    filters(searchParams),
  ]);
  const current = projects.some((project) => project.id === wanted) ? wanted : null;
  const requests = all.filter(
    (request) =>
      (!current || request.project.id === current) && (!status || request.status === status) && (!priority || request.priority === priority),
  );
  const admin = user.role === "ADMIN";
  const fresh = new Set(notices.filter((notice) => REQUEST_KINDS.includes(notice.kind)).map((notice) => notice.targetId));
  const t = REQUESTS[lang];
  const p = PORTAL[lang];
  const labels = LABELS[lang].request;

  const filtered = Boolean(current || status || priority);
  const filter = all.length > 0 && <RequestFilters projects={projects} current={{ project: current, status, priority }} />;

  if (requests.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {filter}
        <EmptyState icon={filtered ? FilterHorizontalIcon : Task01Icon}>
          {filtered ? t.noMatch : admin || projects.length > 0 ? t.empty : t.emptyNoProject}
        </EmptyState>
      </div>
    );
  }

  const groups = REQUEST_ORDER.map((status) => ({ status, items: requests.filter((request) => request.status === status) })).filter(
    (group) => group.items.length > 0,
  );

  return (
    <div className="flex flex-col gap-10">
      {filter}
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
                  <Card className="gap-0 py-6 transition-shadow duration-500 [:target>&]:ring-2 [:target>&]:ring-ring">
                    <CardContent className="flex flex-col px-6 sm:px-7">
                      <div className="flex items-center justify-between gap-4">
                        <p className="flex min-w-0 items-baseline gap-1.5 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                          <span className="min-w-0 truncate">
                            <Link
                              href={`/portal/projects/${request.project.id}`}
                              className="rounded-sm transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring"
                            >
                              {request.project.name}
                            </Link>
                            {admin && ` · ${request.project.client.company ?? request.project.client.name}`}
                          </span>
                          <span aria-hidden>·</span>
                          <time dateTime={request.createdAt.toISOString()} className="shrink-0 text-[14px] font-normal tracking-normal normal-case tabular-nums">
                            {formatDate(request.createdAt, lang)}
                          </time>
                        </p>
                        <div className="-my-1 -mr-2 flex shrink-0 items-center gap-1">
                          {admin ? (
                            <RequestStatusSelect requestId={request.id} title={request.title} status={request.status} />
                          ) : (
                            <RequestBadge status={request.status} className="shrink-0" />
                          )}
                          <RequestMenu request={{ id: request.id, title: request.title, description: request.description, priority: request.priority, files: request.files }} />
                        </div>
                      </div>
                      <h3
                        className={cn(
                          "mt-3 flex min-w-0 items-baseline gap-2 text-[19px] leading-snug font-medium tracking-[-0.01em] wrap-anywhere",
                          request.status === "DONE" && "text-muted-foreground",
                        )}
                      >
                        {fresh.has(request.id) && (
                          <>
                            <span aria-hidden className="size-2 shrink-0 translate-y-[-0.15em] rounded-full bg-[#5b84f1]" />
                            <span className="sr-only">{p.isNew}: </span>
                          </>
                        )}
                        {request.title}
                      </h3>
                      {request.description && (
                        <p className="mt-1.5 max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line text-muted-foreground">{request.description}</p>
                      )}
                      {request.files.length > 0 && (
                        <div className="mt-4">
                          <AttachedFiles files={request.files} />
                        </div>
                      )}
                      {request.reply && (
                        <div className="mt-4 flex flex-col gap-1 rounded-2xl bg-(--wash) px-4 py-3">
                          <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{PROJECT_REQUESTS[lang].reply}</p>
                          <p className="max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line">{request.reply}</p>
                        </div>
                      )}
                      {request.priority !== "NORMAL" && <PriorityBadge priority={request.priority} className="mt-5 self-start" />}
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

function RequestsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-10">
      <div className="flex justify-end gap-2">
        {[28, 36, 32].map((w) => (
          <Skeleton key={w} className="h-9 rounded-full" style={{ width: `${w * 4}px` }} />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-3 w-20 rounded-full" />
        <RequestCardSkeleton priority />
        <RequestCardSkeleton />
        <RequestCardSkeleton />
      </div>
    </div>
  );
}
