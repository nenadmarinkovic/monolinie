import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, Flag02Icon, Folder01Icon } from "@hugeicons/core-free-icons";
import { NewProjectButton } from "@/components/portal/new-project-button";
import { ReadAll } from "@/components/portal/read-notifications";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { StatusBadge } from "@/components/portal/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ListSkeleton, StatementSkeleton } from "@/components/portal/skeletons";
import type { ProjectStatus } from "@/generated/prisma/enums";
import type { Lang } from "@/lib/i18n";
import { getLang, getText } from "@/lib/lang";
import { formatDate, progress, typeLabel } from "@/lib/project-meta";
import { formatMoney } from "@/lib/invoice-meta";
import { getOverview, needsWelcome } from "@/lib/projects";
import { getNews } from "@/lib/notifications";
import { ago, notificationHref, sentence } from "@/lib/notification-text";
import { getTodo } from "@/lib/todo";
import { getCurrentUser } from "@/lib/session";
import { LABELS } from "@/text/labels";
import { INVOICES, NOTIFICATIONS, OVERVIEW, PORTAL } from "@/text/portal";
import { cn } from "cn";
import { WelcomeCard } from "@/components/portal/welcome-card";
import { EmptyNote } from "@/components/portal/empty-note";
import { ArrowText } from "@/components/portal/arrow-text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(OVERVIEW)).title} · Monolinie` };
}

type Overview = Awaited<ReturnType<typeof getOverview>>;

export default async function OverviewPage() {
  const t = await getText(OVERVIEW);

  return (
    <PortalPage
      title={t.title}
      descriptionClassName="max-w-[32ch] text-balance"
      description={
        <Suspense fallback={<StatementSkeleton />}>
          <Statement />
        </Suspense>
      }
      actions={
        <Suspense>
          <ClientAction />
        </Suspense>
      }
      aside={
        <Suspense fallback={<ListSkeleton rows={4} end="pill" link />}>
          <OverviewSide />
        </Suspense>
      }
    >
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewBody />
      </Suspense>
    </PortalPage>
  );
}

async function ClientAction() {
  const user = await getCurrentUser();
  return user?.role === "CLIENT" ? <NewProjectButton /> : null;
}

function list(parts: string[], and: string) {
  if (parts.length <= 1) return parts.join("");
  return `${parts.slice(0, -1).join(", ")}${and}${parts.at(-1)}`;
}

function greeting(timeZone: string | null, lang: Lang) {
  const t = OVERVIEW[lang];
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: timeZone ?? "Europe/Vienna" }).format(new Date()));
  if (hour < 5) return t.evening;
  if (hour < 12) return t.morning;
  if (hour < 18) return t.afternoon;
  return t.evening;
}

function tally(projects: Overview["projects"], status: ProjectStatus[]) {
  return projects.filter((project) => status.includes(project.status)).length;
}

function summary({ user, projects }: Overview, lang: Lang) {
  const t = OVERVIEW[lang];
  if (projects.length === 0) {
    return user.role === "CLIENT" ? t.firstProject : t.noProjects;
  }

  const active = tally(projects, ["ACTIVE"]);
  const review = tally(projects, ["REVIEW"]);
  const requested = tally(projects, ["REQUESTED"]);
  const proposal = tally(projects, ["PROPOSAL"]);
  const parts: string[] = [];

  if (user.role === "ADMIN") {
    if (requested) parts.push(t.newBriefs(requested));
    if (active) parts.push(t.active(active));
    if (review) parts.push(t.withClients(review));
    if (proposal) parts.push(t.proposalsOut(proposal));
  } else {
    if (review) parts.push(t.toReview(review));
    if (active) parts.push(t.active(active));
    if (proposal) parts.push(t.proposalsIn(proposal));
    if (requested) parts.push(t.briefs(requested));
  }

  if (parts.length === 0) return t.quiet;
  return t.have(list(parts, t.and));
}

async function Statement() {
  const overview = await getOverview();
  const lang = await getLang();
  const firstName = overview.user.name.split(" ")[0];
  return (
    <>
      <span className="text-muted-foreground">
        {greeting(overview.user.timeZone, lang)}
        {firstName && `, ${firstName}`}.
      </span>{" "}
      {summary(overview, lang)}
    </>
  );
}

function client(project: Overview["projects"][number]) {
  return project.client.company ?? project.client.name;
}

async function OverviewSide() {
  const { user, projects } = await getOverview();
  const lang = await getLang();
  const t = OVERVIEW[lang];
  const p = PORTAL[lang];

  return (
    <>
      <Suspense>
        <News />
      </Suspense>
      {projects.length > 0 && (
        <Card size="sm" className="gap-4 py-5">
          <CardHeader className="px-5">
            <CardTitle className="flex items-baseline justify-between gap-4">
              {t.recent}
              <Link
                href="/portal/projects"
                className="group inline-flex items-center gap-1.5 text-[15px] font-normal text-muted-foreground transition-[color,scale] duration-200 hover:text-foreground active:scale-97 active:duration-75 motion-reduce:active:scale-100"
              >
                {t.all}
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  strokeWidth={1.8}
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </Link>
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5">
            <ul className="@container -my-3 flex flex-col divide-y divide-border">
              {projects.slice(0, 4).map((project) => {
                const stage = progress(project.milestones);
                return (
                  <li key={project.id}>
                    <Link
                      href={`/portal/projects/${project.id}`}
                      className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-2 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring @lg:grid-cols-[minmax(0,1fr)_8rem_7.25rem]"
                    >
                      <span className="min-w-0">
                        <span className="line-clamp-2 block text-[15px] font-medium wrap-break-word transition-opacity group-hover:opacity-70">{project.name}</span>
                        <span className="mt-0.5 block text-pretty sm:truncate text-[13px] text-muted-foreground">
                          {typeLabel(project, lang)}
                          {user.role === "ADMIN" && ` · ${client(project)}`} · {t.updated(formatDate(project.updatedAt, lang))}
                        </span>
                      </span>
                      <span className="hidden flex-col gap-1.5 @lg:flex">
                        {stage.total > 0 ? (
                          <>
                            <span className="text-right text-[14px] text-muted-foreground tabular-nums">
                              {p.of(stage.done, stage.total)}
                            </span>
                            <Progress value={stage.percent} aria-label={p.complete(stage.percent)} />
                          </>
                        ) : (
                          <span className="text-right text-[14px] text-muted-foreground">{p.notPlanned}</span>
                        )}
                      </span>
                      <span className="flex justify-end">
                        <StatusBadge status={project.status} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>
      )}
    </>
  );
}

async function OverviewBody() {
  const [{ user, projects }, welcome] = await Promise.all([getOverview(), needsWelcome()]);
  const lang = await getLang();
  const t = OVERVIEW[lang];
  const intro = welcome && <WelcomeCard brief={projects.some((project) => project.status === "REQUESTED")} />;
  const stages = LABELS[lang].milestone;

  if (projects.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        {intro}
        <EmptyState icon={Folder01Icon}>
          {user.role === "CLIENT" ? (
            <div className="flex flex-col items-center gap-4">
              <p>{t.emptyClient}</p>
              <NewProjectButton variant="outline" />
            </div>
          ) : (
            t.emptyStudio
          )}
        </EmptyState>
      </div>
    );
  }

  const open = projects.filter((project) => project.status !== "COMPLETED");

  const upcoming = open
    .flatMap((project) =>
      project.milestones.filter((milestone) => milestone.status !== "DONE").map((milestone) => ({ ...milestone, project })),
    )
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "IN_PROGRESS" ? -1 : 1;
      return (a.dueDate?.getTime() ?? Infinity) - (b.dueDate?.getTime() ?? Infinity);
    })
    .slice(0, 5);

  return (
    <div className="@container flex flex-col gap-6">
      {intro}
      <Suspense fallback={<ListSkeleton rows={2} end="button" />}>
        <Todo />
      </Suspense>

      <Card className="gap-5 py-6">
        <CardHeader className="px-6">
          <CardTitle>{t.comingUp}</CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          {upcoming.length === 0 ? (
            <EmptyNote icon={Flag02Icon}>{t.noMilestones}</EmptyNote>
          ) : (
            <ul className="-my-3 flex flex-col divide-y divide-border">
              {upcoming.map((milestone) => (
                <li key={milestone.id}>
                  <Link
                    href={`/portal/projects/${milestone.project.id}`}
                    className="group flex items-baseline justify-between gap-6 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-[16px] font-medium @md:text-[17px] transition-opacity group-hover:opacity-70">{milestone.title}</span>
                      <span className="mt-0.5 block truncate text-[14px] text-muted-foreground @md:text-[15px]">
                        {milestone.project.name}
                        {user.role === "ADMIN" && ` · ${client(milestone.project)}`}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-[14px] tabular-nums @md:text-[15px]",
                        milestone.status === "IN_PROGRESS" ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {milestone.status === "IN_PROGRESS" ? stages.IN_PROGRESS : (formatDate(milestone.dueDate, lang) ?? stages.UPCOMING)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

    </div>
  );
}

type Item = { key: string; href: string; title: string; detail: string; go: string; urgent?: boolean };

function who(c: { name: string; company: string | null }) {
  return c.company ?? c.name;
}

async function Todo() {
  const { admin, unread, projects, requests, invoices } = await getTodo();
  const lang = await getLang();
  const t = OVERVIEW[lang];
  const status = LABELS[lang].status;
  const items: Item[] = [];
  const waiting: Item[] = [];

  if (admin) {
    for (const invoice of invoices.filter((invoice) => invoice.reportedAt)) {
      items.push({
        key: `payment-${invoice.id}`,
        href: "/portal/invoices",
        title: INVOICES[lang].checkPayment(invoice.number),
        detail: `${formatMoney(invoice.cents, lang)} · ${INVOICES[lang].reportedOn(formatDate(invoice.reportedAt!, lang))} · ${who(invoice.project.client)}`,
        go: t.go.view,
      });
    }
  }

  for (const invoice of invoices.filter((invoice) => invoice.overdue && !(admin && invoice.reportedAt))) {
    const amount = formatMoney(invoice.cents, lang);
    items.push({
      key: `invoice-${invoice.id}`,
      href: "/portal/invoices",
      title: admin ? t.overdueTitle(invoice.number) : t.invoiceTitle(invoice.number),
      detail: `${t.overdue(amount, formatDate(invoice.dueDate, lang))}${admin ? ` · ${who(invoice.project.client)}` : ""}`,
      go: t.go.view,
      urgent: true,
    });
  }

  for (const project of projects) {
    const href = `/portal/projects/${project.id}`;
    const since = project.statusAt ? t.since(status[project.status], formatDate(project.statusAt, lang)) : status[project.status];
    if (admin && project.status === "REQUESTED") {
      items.push({
        key: project.id,
        href,
        title: project.declinedAt ? t.reviseTitle(project.name) : t.briefTitle(project.name),
        detail: `${who(project.client)} · ${formatDate(project.declinedAt ?? project.createdAt, lang)}`,
        go: t.go.open,
      });
    } else if (admin) {
      waiting.push({ key: project.id, href, title: project.name, detail: `${since} · ${who(project.client)}`, go: t.go.open });
    } else if (project.status === "REVIEW") {
      items.push({ key: project.id, href, title: t.reviewTitle(project.name), detail: project.milestones[0]?.title ?? t.reviewDetail, go: t.go.review });
    } else if (project.status === "PROPOSAL") {
      items.push({ key: project.id, href, title: t.proposalTitle(project.name), detail: since, go: t.go.open });
    }
  }

  for (const { project, count } of unread) {
    items.push({
      key: `messages-${project.id}`,
      href: `/portal/messages?project=${project.id}`,
      title: t.messagesTitle(count),
      detail: admin ? `${project.name} · ${who(project.client)}` : project.name,
      go: t.go.read,
    });
  }

  for (const request of requests) {
    items.push({
      key: `request-${request.id}`,
      href: "/portal/requests",
      title: request.title,
      detail: `${t.requestDetail(request.project.name)} · ${who(request.project.client)}`,
      go: t.go.open,
    });
  }

  if (!admin) {
    for (const invoice of invoices.filter((invoice) => !invoice.overdue)) {
      items.push({
        key: `invoice-${invoice.id}`,
        href: "/portal/invoices",
        title: t.invoiceTitle(invoice.number),
        detail: t.due(formatMoney(invoice.cents, lang), formatDate(invoice.dueDate, lang)),
        go: t.go.view,
      });
    }
  }

  return (
    <>
      <Card className={cn("gap-5 py-6", items.length > 0 && "ring-1 ring-[#5b84f1]/35")}>
        <CardHeader className="px-6">
          <CardTitle className="flex items-center gap-2.5">
            {items.length > 0 && <span aria-hidden className="size-2 rounded-full bg-[#5b84f1]" />}
            {t.todo}
            {items.length > 0 && <span className="font-normal text-muted-foreground tabular-nums">{items.length}</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="px-6">
          {items.length === 0 ? (
            <p className="text-[16px] text-muted-foreground">{admin ? t.nothingStudio : t.nothingClient}</p>
          ) : (
            <TodoList items={items} action />
          )}
        </CardContent>
      </Card>

      {waiting.length > 0 && (
        <Card className="gap-5 py-6">
          <CardHeader className="px-6">
            <CardTitle>{t.waitingClients}</CardTitle>
          </CardHeader>
          <CardContent className="px-6">
            <TodoList items={waiting} />
          </CardContent>
        </Card>
      )}
    </>
  );
}

const NEWS = 6;

async function News() {
  const [{ shown, unread }, lang] = await Promise.all([getNews(NEWS), getLang()]);
  if (shown.length === 0) return null;
  const t = NOTIFICATIONS[lang];
  const more = unread - shown.filter((notice) => notice.fresh).length;

  return (
    <Card size="sm" className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle className="flex items-baseline justify-between gap-4">
          {t.title}
          {unread > 0 && <ReadAll label={t.readAll} />}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-5">
        <ul className="-my-3 flex flex-col divide-y divide-border">
          {shown.map((notice) => (
            <li key={notice.id}>
              <Link
                href={notificationHref(notice)}
                className="group flex items-baseline gap-3 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                {notice.fresh && <span aria-hidden className="size-2 shrink-0 translate-y-[-0.1em] rounded-full bg-[#5b84f1]" />}
                <span className="min-w-0">
                  {notice.fresh && <span className="sr-only">{PORTAL[lang].isNew}: </span>}
                  <span className="block text-[15px] text-pretty transition-opacity group-hover:opacity-70"><ArrowText text={sentence(notice, lang)} /></span>
                  <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                    {notice.project.name} · {ago(notice.at, lang)}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {more > 0 && <p className="mt-4 text-[14px] text-muted-foreground">{t.more(more)}</p>}
      </CardContent>
    </Card>
  );
}

function TodoList({ items, action }: { items: Item[]; action?: boolean }) {
  return (
    <ul className="-my-3 flex flex-col divide-y divide-border">
      {items.map((item) => (
        <li key={item.key}>
          <Link
            href={item.href}
            className="group flex items-center justify-between gap-6 py-3.5 outline-none focus-visible:ring-3 focus-visible:ring-ring"
          >
            <span className="min-w-0">
              <span className="block truncate text-[16px] font-medium transition-opacity group-hover:opacity-70 @md:text-[17px]">{item.title}</span>
              <span className={cn("mt-0.5 block truncate text-[14px] @md:text-[15px]", item.urgent ? "text-destructive" : "text-muted-foreground")}>
                {item.detail}
              </span>
            </span>
            {action ? (
              <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-secondary px-4 text-[14px] font-medium transition-colors group-hover:bg-foreground/10">
                {item.go}
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  strokeWidth={1.8}
                  className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                />
              </span>
            ) : (
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.8}
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <ListSkeleton rows={2} end="button" />
      <ListSkeleton rows={3} />
    </div>
  );
}
