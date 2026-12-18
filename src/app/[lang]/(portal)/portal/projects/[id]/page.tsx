import type { Metadata } from "next";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon, ArrowUpRight01Icon, PencilEdit02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { ActivityCard } from "@/components/portal/activity-card";
import { AttachedFiles } from "@/components/portal/attached-files";
import { DeleteProject } from "@/components/portal/delete-project";
import { type Detail, DetailList } from "@/components/portal/detail-list";
import { MilestoneEditor } from "@/components/portal/milestone-editor";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import { NewRequest } from "@/components/portal/new-request";
import { ReadProject } from "@/components/portal/read-notifications";
import { PortalPage } from "@/components/portal/page-header";
import { AgreedScope, ProposalEditor, ProposalPanel } from "@/components/portal/proposal";
import { ReviewPanel } from "@/components/portal/review-panel";
import { StageCard } from "@/components/portal/stage-card";
import { StartDate, StatusSelect } from "@/components/portal/project-controls";
import { PriorityBadge, RequestBadge, StatusBadge } from "@/components/portal/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { formatMoney } from "@/lib/invoice-meta";
import { getLang, getText } from "@/lib/lang";
import { canEditProject, formatDate, previewHost, progress, toDay, typeLabel } from "@/lib/project-meta";
import { getConversation } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { getProject } from "@/lib/projects";
import { BUDGET_LABELS, LABELS } from "@/text/labels";
import { MESSAGES, MONEY, PORTAL, PROJECT, PROJECT_FILES, PROJECT_REQUESTS, PROPOSAL, STAGE } from "@/text/portal";
import { cn } from "cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(PORTAL)).project} · Monolinie` };
}

export default function ProjectPage({ params }: PageProps<"/[lang]/portal/projects/[id]">) {
  return (
    <Suspense fallback={<ProjectSkeleton />}>
      <Project params={params} />
    </Suspense>
  );
}

async function Project({ params }: { params: PageProps<"/[lang]/portal/projects/[id]">["params"] }) {
  const { id } = await params;
  const { user, project } = await getProject(id);
  const lang = await getLang();
  const t = PROJECT[lang];
  const p = PORTAL[lang];
  const { done, total, percent } = progress(project.milestones);
  const admin = user.role === "ADMIN";
  const goals = project.goals?.split("\n").filter(Boolean) ?? [];
  const o = PROPOSAL[lang];
  const current = project.milestones.find((milestone) => milestone.status === "IN_PROGRESS")?.title ?? null;
  const early = project.status === "REQUESTED" || project.status === "PROPOSAL";
  const price = project.price === null ? null : formatMoney(project.price, lang);
  const terms = { price, scope: project.proposal, deadline: formatDate(project.deadline, lang) };
  const budget = project.budget && (BUDGET_LABELS[lang][project.budget] ?? project.budget);
  const stage = (
    <StageCard
      status={project.status}
      statusAt={project.statusAt}
      milestone={current}
      next={project.milestones.find((milestone) => milestone.status === "UPCOMING")?.title ?? null}
      declined={Boolean(project.declinedAt)}
      note={project.statusNote}
      milestones={{ done, total }}
      admin={admin}
      lang={lang}
    />
  );

  const details: Detail[] = [
    {
      label: p.status,
      value: admin ? <StatusSelect projectId={project.id} status={project.status} /> : <StatusBadge status={project.status} />,
    },
    { label: t.type, value: typeLabel(project, lang) },
    ...(admin
      ? [{ label: t.client, value: [project.client.name, project.client.company].filter(Boolean).join(", ") }]
      : []),
    {
      label: t.started,
      value: admin ? <StartDate projectId={project.id} day={toDay(project.startDate)} /> : formatDate(project.startDate, lang),
      empty: t.notYet,
    },
    {
      label: t.deadline,
      value: admin || project.status !== "REQUESTED" ? formatDate(project.deadline, lang) : null,
      empty: early ? o.setWithProposal : t.toAgree,
    },
    ...(project.wish && project.wish.getTime() !== project.deadline?.getTime() ? [{ label: o.wish, value: formatDate(project.wish, lang) }] : []),
    ...(price && (admin || project.status !== "REQUESTED") ? [{ label: project.acceptedAt ? o.agreedPrice : o.price, value: price }] : []),
    ...(budget || !price ? [{ label: price || !early ? o.briefBudget : t.budget, value: budget, empty: early ? o.setWithProposal : t.toAgree }] : []),
  ];

  return (
    <PortalPage
      title={t.title}
      parent={{ href: "/portal/projects", label: p.nav.projects }}
      description={project.name}
      actions={
        (project.preview || canEditProject(user, project)) && (
          <>
            {project.preview && (
              <Button className="max-w-full shrink" asChild>
                <a
                  href={`https://${previewHost(project.preview)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t.openPreview(previewHost(project.preview))}
                >
                  <span className="truncate">{previewHost(project.preview)}</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} strokeWidth={1.8} data-icon="inline-end" />
                </a>
              </Button>
            )}
            {canEditProject(user, project) && (
              <Button variant="outline" asChild>
                <Link href={`/portal/projects/${project.id}/edit`}>
                  <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} data-icon="inline-start" />
                  {t.edit}
                </Link>
              </Button>
            )}
            {canEditProject(user, project) && <DeleteProject projectId={project.id} name={project.name} studio={admin} />}
          </>
        )
      }
      aside={
        <>
          <div className="lg:hidden">{stage}</div>
          <DetailList items={details} />
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <ReadProject projectId={project.id} />
        <div className="max-lg:hidden">{stage}</div>

        {project.status === "PROPOSAL" && !admin && (
          <ProposalPanel projectId={project.id} sent={formatDate(project.proposalAt, lang)} {...terms} />
        )}

        {early && admin && (
          <ProposalEditor
            projectId={project.id}
            out={project.status === "PROPOSAL"}
            price={project.price === null ? "" : (project.price / 100).toFixed(2)}
            scope={project.proposal ?? ""}
            deadline={toDay(project.deadline ?? project.wish)}
          />
        )}

        {project.status === "REVIEW" && !admin && (
          <ReviewPanel projectId={project.id} milestone={current} preview={project.preview && previewHost(project.preview)} />
        )}

        {admin ? (
          <MilestoneEditor
            projectId={project.id}
            milestones={project.milestones.map(({ id, title, description, status, dueDate }) => ({
              id,
              title,
              description,
              status,
              dueDate: toDay(dueDate),
            }))}
          />
        ) : (
          <Card className="gap-6 py-6">
            <CardHeader className="px-6">
              <CardTitle className="flex items-baseline justify-between gap-4">
                {p.milestones}
                {total > 0 && (
                  <span className="text-[15px] font-normal text-muted-foreground tabular-nums">
                    {t.done(done, total)}
                  </span>
                )}
              </CardTitle>
              {total > 0 && <Progress value={percent} className="mt-3" aria-label={p.complete(percent)} />}
            </CardHeader>
            <CardContent className="px-6">
              {total === 0 ? (
                <p className="text-[15px] text-muted-foreground">{p.planned}</p>
              ) : (
                <ol className="flex flex-col">
                  {project.milestones.map((milestone, index) => {
                    const last = index === project.milestones.length - 1;
                    return (
                      <li key={milestone.id} className="relative flex gap-4 pb-6 last:pb-0">
                        {!last && <span aria-hidden className="absolute top-7 bottom-1 left-2.75 w-px bg-border" />}
                        <MilestoneIcon status={milestone.status} className="mt-0.5" />
                        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                          <div className="min-w-0">
                            <p
                              className={cn(
                                "text-[16px] font-medium sm:text-[17px]",
                                milestone.status === "UPCOMING" && "font-normal text-muted-foreground",
                              )}
                            >
                              {milestone.title}
                            </p>
                            {milestone.description && <p className="mt-1 text-[15px] text-muted-foreground">{milestone.description}</p>}
                          </div>
                          <p className="shrink-0 text-[15px] text-muted-foreground tabular-nums">
                            {milestone.status === "IN_PROGRESS" ? (
                              <span className="text-foreground">
                                {project.status === "REVIEW" ? PROJECT_REQUESTS[lang].waitingReview : LABELS[lang].milestone.IN_PROGRESS}
                              </span>
                            ) : (
                              formatDate(milestone.dueDate, lang)
                            )}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>
        )}

        <Suspense fallback={<Skeleton className="h-60 rounded-[20px]" />}>
          <Requests project={{ id: project.id, name: project.name }} />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-76 rounded-[20px]" />}>
          <Messages projectId={project.id} />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-48 rounded-[20px]" />}>
          <Money projectId={project.id} price={project.acceptedAt || !early ? project.price : null} />
        </Suspense>

        <Suspense fallback={<Skeleton className="h-48 rounded-[20px]" />}>
          <Files projectId={project.id} />
        </Suspense>

        {!early && (project.proposal || project.price !== null) && (
          <AgreedScope accepted={formatDate(project.acceptedAt, lang)} {...terms} />
        )}

        <Card className="gap-5 py-6">
          <CardHeader className="px-6">
            <CardTitle>{t.brief}</CardTitle>
            {!admin && !canEditProject(user, project) && (
              <p className="mt-1.5 max-w-[62ch] text-[15px] text-pretty text-muted-foreground">{STAGE[lang].locked}</p>
            )}
          </CardHeader>
          <CardContent className="flex flex-col gap-6 px-6">
            <p className="max-w-[68ch] text-[16px] sm:text-[17px] leading-relaxed whitespace-pre-line">{project.summary}</p>
            {goals.length > 0 && (
              <div>
                <p className="text-[15px] text-muted-foreground">{t.goals}</p>
                <ul className="mt-2 flex flex-col gap-2 text-[16px] sm:text-[17px]">
                  {goals.map((goal) => (
                    <li key={goal} className="flex gap-3">
                      <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                      {goal}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <Suspense fallback={<Skeleton className="h-60 rounded-[20px]" />}>
          <ActivityCard project={{ id: project.id, createdAt: project.createdAt, client: project.client }} lang={lang} />
        </Suspense>
      </div>
    </PortalPage>
  );
}

const SHOWN_REQUESTS = 4;

function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-normal text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
    >
      {children}
      <HugeiconsIcon
        icon={ArrowRight02Icon}
        strokeWidth={1.8}
        aria-hidden
        className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}

async function Money({ projectId, price }: { projectId: string; price: number | null }) {
  const [invoices, lang] = await Promise.all([
    prisma.invoice.findMany({ where: { projectId }, select: { cents: true, status: true } }),
    getLang(),
  ]);
  if (price === null && invoices.length === 0) return null;
  const t = MONEY[lang];
  const invoiced = invoices.reduce((sum, invoice) => sum + invoice.cents, 0);
  const paid = invoices.filter((invoice) => invoice.status === "PAID").reduce((sum, invoice) => sum + invoice.cents, 0);
  const percent = price ? Math.min(100, Math.round((paid / price) * 100)) : null;
  const figures = [
    ...(price !== null ? [{ label: t.agreed, value: price }] : []),
    { label: t.invoiced, value: invoiced },
    { label: t.paid, value: paid },
    ...(invoiced > paid ? [{ label: t.open, value: invoiced - paid }] : []),
    ...(price !== null && price > invoiced ? [{ label: t.left, value: price - invoiced }] : []),
  ];

  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span>{t.title}</span>
          <CardLink href="/portal/invoices">{t.all}</CardLink>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 px-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(8rem,1fr))]">
          {figures.map((figure) => (
            <div key={figure.label} className="flex flex-col gap-1">
              <dt className="text-[14px] text-muted-foreground">{figure.label}</dt>
              <dd className="font-serif text-[22px] leading-none tracking-[-0.01em] tabular-nums">{formatMoney(figure.value, lang)}</dd>
            </div>
          ))}
        </dl>
        {percent !== null && <Progress value={percent} aria-label={t.paidOf(percent)} />}
        {invoices.length === 0 && <p className="text-[15px] text-muted-foreground">{t.none}</p>}
      </CardContent>
    </Card>
  );
}

async function Files({ projectId }: { projectId: string }) {
  const [files, lang] = await Promise.all([
    prisma.attachment.findMany({
      where: { OR: [{ message: { projectId } }, { request: { projectId } }] },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, size: true },
    }),
    getLang(),
  ]);
  if (files.length === 0) return null;
  const t = PROJECT_FILES[lang];

  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span>{t.title}</span>
          <span className="text-[15px] font-normal text-muted-foreground">{t.count(files.length)}</span>
        </CardTitle>
        <p className="mt-1.5 text-[15px] text-muted-foreground">{t.detail}</p>
      </CardHeader>
      <CardContent className="px-6">
        <AttachedFiles files={files} />
      </CardContent>
    </Card>
  );
}

async function Requests({ project }: { project: { id: string; name: string } }) {
  const [requests, lang] = await Promise.all([
    prisma.request.findMany({
      where: { projectId: project.id },
      orderBy: [{ status: "asc" }, { priority: "desc" }, { createdAt: "desc" }],
      select: { id: true, title: true, status: true, priority: true },
    }),
    getLang(),
  ]);
  const t = PROJECT_REQUESTS[lang];
  const open = requests.filter((request) => request.status !== "DONE");
  const done = requests.length - open.length;

  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span>{t.title}</span>
          <Link
            href={`/portal/requests?project=${project.id}`}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-normal text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            {t.all}
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              strokeWidth={1.8}
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-6">
        {open.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">{t.empty}</p>
        ) : (
          <ul className="-my-3 flex flex-col divide-y divide-border">
            {open.slice(0, SHOWN_REQUESTS).map((request) => (
              <li key={request.id}>
                <Link
                  href={`/portal/requests?project=${project.id}#request-${request.id}`}
                  className="group flex items-center justify-between gap-4 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                >
                  <span className="min-w-0 truncate text-[16px] font-medium transition-opacity group-hover:opacity-70">{request.title}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    {request.priority !== "NORMAL" && <PriorityBadge priority={request.priority} className="max-sm:hidden" />}
                    <RequestBadge status={request.status} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <span className="text-[14px] text-muted-foreground">
            {open.length > SHOWN_REQUESTS && `+${open.length - SHOWN_REQUESTS} · `}
            {done > 0 && t.done(done)}
          </span>
          <NewRequest projects={[project]} variant="outline" size="sm" />
        </div>
      </CardContent>
    </Card>
  );
}

async function Messages({ projectId }: { projectId: string }) {
  const [{ messages, unread }, lang] = await Promise.all([getConversation(projectId), getLang()]);
  const t = MESSAGES[lang];
  const recent = messages.slice(-2);

  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span className="flex items-center gap-2.5">
            {t.title}
            {unread > 0 && (
              <span className="inline-flex h-6 items-center rounded-full bg-[#5b84f1] px-2.5 text-[13px] font-medium text-white tabular-nums">{t.new(unread)}</span>
            )}
          </span>
          <Link
            href={`/portal/messages?project=${projectId}`}
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-normal text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
          >
            {t.openConversation}
            <HugeiconsIcon
              icon={ArrowRight02Icon}
              strokeWidth={1.8}
              aria-hidden
              className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
            />
          </Link>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">
        {recent.length === 0 ? (
          <p className="text-[15px] text-muted-foreground">{t.noMessages}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-border">
            {recent.map((message) => (
              <li key={message.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <span
                  aria-hidden
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-full text-[12px] font-medium",
                    message.mine ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {message.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex items-baseline justify-between gap-3 text-[14px] text-muted-foreground">
                    <span className="font-medium text-foreground">{message.mine ? t.you : message.author}</span>
                    <time className="shrink-0 tabular-nums">{message.time}</time>
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[15px] wrap-anywhere text-muted-foreground">
                    {message.body || message.files.map((file) => file.name).join(", ")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

function ProjectSkeleton() {
  return (
    <div className="grid items-start gap-x-[clamp(40px,6vw,112px)] gap-y-8 lg:grid-cols-[minmax(280px,26rem)_minmax(0,1fr)]">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="mt-5 h-76 w-full rounded-[20px]" />
      </div>
      <div className="flex flex-col gap-6">
        <Skeleton className="h-96 rounded-[20px]" />
        <Skeleton className="h-60 rounded-[20px]" />
      </div>
    </div>
  );
}
