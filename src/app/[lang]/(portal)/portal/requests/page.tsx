import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FilterHorizontalIcon, Task01Icon } from "@hugeicons/core-free-icons";
import { AttachedFiles } from "@/components/portal/attached-files";
import { ReadKinds } from "@/components/portal/read-notifications";
import { NewRequest } from "@/components/portal/new-request";
import { NextSteps } from "@/components/portal/next-steps";
import { RequestFilters } from "@/components/portal/request-filters";
import { RequestThread } from "@/components/portal/request-thread";
import { RequestMenu } from "@/components/portal/request-menu";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { RequestStatusSelect } from "@/components/portal/project-controls";
import { PriorityBadge, RequestBadge } from "@/components/portal/status-badge";
import { Card, CardContent } from "@/components/ui/card";
import { RequestCardSkeleton } from "@/components/portal/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { acceptsRequests, formatDate } from "@/lib/project-meta";
import { toMessages } from "@/lib/messages";
import { getNotices } from "@/lib/notifications";
import { REQUEST_KINDS } from "@/lib/notification-text";
import { getRequests } from "@/lib/projects";
import { LABELS } from "@/text/labels";
import { COMMENTS, PORTAL, REQUESTS } from "@/text/portal";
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
      descriptionClassName="text-balance"
      aside={
        <Suspense fallback={<SideSkeleton />}>
          <RequestSide />
        </Suspense>
      }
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
  const open = projects.filter((item) => acceptsRequests(item.status));
  const only = open.filter((item) => item.id === project);
  return user.role === "CLIENT" && open.length > 0 ? <NewRequest projects={only.length ? only : open} /> : null;
}

async function RequestSide() {
  const [{ user, requests }, lang] = await Promise.all([getRequests(), getLang()]);
  const t = REQUESTS[lang];
  const labels = LABELS[lang].request;
  const steps = <NextSteps heading={t.howItWorks} steps={user.role === "ADMIN" ? t.studioSteps : t.steps} />;
  if (requests.length === 0) return steps;
  const count = (status: (typeof REQUEST_ORDER)[number]) => requests.filter((request) => request.status === status).length;
  const high = requests.filter((request) => request.status !== "DONE" && request.priority === "HIGH").length;

  return (
    <>
      <section aria-labelledby="requests-summary" className="flex flex-col gap-3">
        <h2 id="requests-summary" className="flex min-h-8 items-center text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
          {t.summary}
        </h2>
        <Card size="sm" className="py-5">
          <CardContent className="flex flex-col gap-4 px-5">
            <div className="flex flex-col gap-1.5">
              <span className="text-[14px] text-muted-foreground">{t.toDo}</span>
              <span className="font-serif text-[26px] leading-none tracking-[-0.01em] tabular-nums">{count("OPEN") + count("IN_PROGRESS")}</span>
            </div>
            <dl className="flex flex-col gap-2 text-[14px]">
              {REQUEST_ORDER.map((status) => (
                <div key={status} className="flex items-baseline justify-between gap-4">
                  <dt className="text-muted-foreground">{labels[status]}</dt>
                  <dd className="tabular-nums">{count(status)}</dd>
                </div>
              ))}
              {high > 0 && (
                <div className="flex items-baseline justify-between gap-4 text-destructive">
                  <dt>{t.highOpen}</dt>
                  <dd className="tabular-nums">{high}</dd>
                </div>
              )}
            </dl>
          </CardContent>
        </Card>
      </section>
      {steps}
    </>
  );
}

function SideSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-3">
      <div className="flex min-h-8 items-center">
        <Skeleton className="h-3 w-20 rounded-full" />
      </div>
      <div className="surface-card flex flex-col gap-4 rounded-[20px] px-5 py-5">
        <Skeleton className="h-7 w-10 rounded-full" />
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-3 w-full rounded-full" />
        ))}
      </div>
    </div>
  );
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
  const commented = new Set(notices.filter((notice) => notice.kind === "REQUEST_COMMENT").map((notice) => notice.targetId));
  const t = REQUESTS[lang];
  const p = PORTAL[lang];
  const labels = LABELS[lang].request;

  const filtered = Boolean(current || status || priority);
  const bar = <RequestFilters projects={projects} current={{ project: current, status, priority }} />;

  if (requests.length === 0) {
    return (
      <div className="flex flex-col gap-3">
        {all.length > 0 && <div className="flex min-h-8 items-center justify-end">{bar}</div>}
        <EmptyState icon={filtered ? FilterHorizontalIcon : Task01Icon}>
          {filtered ? t.noMatch : admin ? t.empty : projects.length === 0 ? t.emptyNoProject : projects.some((item) => acceptsRequests(item.status)) ? t.empty : t.emptyNotYet}
        </EmptyState>
      </div>
    );
  }

  const groups = REQUEST_ORDER.map((status) => ({ status, items: requests.filter((request) => request.status === status) })).filter(
    (group) => group.items.length > 0,
  );

  return (
    <div className="flex flex-col gap-10">
      <ReadKinds kinds={REQUEST_KINDS} when={fresh.size > 0} />
      {groups.map(({ status, items }, index) => (
        <section key={status} aria-labelledby={`requests-${status}`} className="flex flex-col gap-3">
          <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id={`requests-${status}`} className="flex items-center gap-2 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
              {labels[status]}
              <span className="tabular-nums">{items.length}</span>
            </h2>
            {index === 0 && bar}
          </div>
          <ul className="flex flex-col gap-3">
            {items.map((request) => {
              const comments = toMessages(request.comments, user, lang);
              const latest = comments.at(-1);
              return (
                <li key={request.id} id={`request-${request.id}`} className="scroll-mt-[calc(var(--head)+1.5rem)]">
                  <Card className="gap-0 py-6 transition-shadow duration-500 [:target>&]:ring-2 [:target>&]:ring-ring">
                    <CardContent className="flex flex-col px-6 sm:px-7">
                      <div className="flex items-start justify-between gap-x-4 gap-y-3 max-sm:flex-col-reverse sm:items-center">
                        <p className="flex max-w-full min-w-0 items-baseline gap-1.5 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">
                          <span className="min-w-0 wrap-anywhere sm:truncate">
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
                        <div className="-my-1 -mr-2 flex shrink-0 items-center gap-1 max-sm:w-[calc(100%+0.5rem)] max-sm:justify-between">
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
                      {latest && (
                        <div className="mt-4 flex flex-col gap-1 rounded-2xl bg-(--wash) px-4 py-3">
                          <p className="text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{latest.mine ? COMMENTS[lang].you : latest.author}</p>
                          <p className="line-clamp-3 max-w-[68ch] text-[15px] leading-relaxed wrap-anywhere whitespace-pre-line">
                            {latest.body || latest.files.map((file) => file.name).join(", ")}
                          </p>
                        </div>
                      )}
                      <div className="mt-5 flex flex-wrap items-center gap-2.5">
                        {request.priority !== "NORMAL" && <PriorityBadge priority={request.priority} />}
                        <RequestThread
                          request={{ id: request.id, title: request.title, project: request.project.name }}
                          messages={comments}
                          unread={commented.has(request.id)}
                        />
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

function RequestsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-10">
      <div className="flex flex-col gap-3">
        <div className="flex min-h-8 items-center justify-between">
          <Skeleton className="h-3 w-20 rounded-full" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-8 w-24 rounded-full" />
            ))}
          </div>
        </div>
        <RequestCardSkeleton priority />
        <RequestCardSkeleton />
        <RequestCardSkeleton />
      </div>
    </div>
  );
}

