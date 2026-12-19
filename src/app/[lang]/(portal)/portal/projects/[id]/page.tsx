import type { Metadata } from "next";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowRight02Icon, ArrowUpRight01Icon, BubbleChatIcon, Flag02Icon, PencilEdit02Icon, Task01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { ActivityCard } from "@/components/portal/activity-card";
import { AttachedFiles } from "@/components/portal/attached-files";
import { DeleteProject } from "@/components/portal/delete-project";
import { type Detail, DetailList } from "@/components/portal/detail-list";
import { EmptyNote } from "@/components/portal/empty-note";
import { MilestoneEditor } from "@/components/portal/milestone-editor";
import { MilestoneIcon } from "@/components/portal/milestone-icon";
import { NewRequest } from "@/components/portal/new-request";
import { ReadProject } from "@/components/portal/read-notifications";
import { PortalPage } from "@/components/portal/page-header";
import { ProposalEditor, ProposalPanel } from "@/components/portal/proposal";
import { ReviewPanel } from "@/components/portal/review-panel";
import { StageCard } from "@/components/portal/stage-card";
import { StartDate, StatusSelect } from "@/components/portal/project-controls";
import { PriorityBadge, RequestBadge, StatusBadge } from "@/components/portal/status-badge";
import { ActivitySkeleton, DetailsSkeleton, HeaderSkeleton, SectionSkeleton, StageSkeleton } from "@/components/portal/skeletons";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { MilestoneStatus, ProjectStatus } from "@/generated/prisma/enums";
import type { Lang } from "@/lib/i18n";
import { formatMoney } from "@/lib/invoice-meta";
import { getLang, getText } from "@/lib/lang";
import { acceptsRequests, canEditProject, formatDate, previewHost, progress, toDay, typeLabel } from "@/lib/project-meta";
import { getConversation } from "@/lib/messages";
import { prisma } from "@/lib/prisma";
import { getProject } from "@/lib/projects";
import { getProjectDue } from "@/lib/todo";
import { BUDGET_LABELS, LABELS } from "@/text/labels";
import { MESSAGES, MONEY, PORTAL, PROJECT, PROJECT_FILES, PROJECT_REQUESTS, PROJECT_SIDE, PROPOSAL, STAGE } from "@/text/portal";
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
      admin={admin}
      lang={lang}
    >
      {admin ? (
        <MilestoneEditor
          bare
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
        (project.milestones.length > 0 || !early) && <ClientMilestones milestones={project.milestones} status={project.status} lang={lang} />
      )}
    </StageCard>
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
    ...(price && early && (admin || project.status !== "REQUESTED") ? [{ label: project.acceptedAt ? o.agreedPrice : o.price, value: price }] : []),
    ...(budget || !price ? [{ label: price || !early ? o.briefBudget : t.budget, value: budget, empty: early ? o.setWithProposal : t.toAgree }] : []),
  ];

  return (
    <PortalPage
      title={t.title}
      parent={{ href: "/portal/projects", label: p.nav.projects }}
      description={
        <>
          {project.name}
          {project.preview && (
            <a
              href={`https://${previewHost(project.preview)}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.openPreview(previewHost(project.preview))}
              className="group mt-2 flex w-fit max-w-full items-center gap-1.5 rounded-sm text-[16px] tracking-normal text-muted-foreground transition-colors outline-none hover:text-ink focus-visible:ring-3 focus-visible:ring-ring"
            >
              <span className="truncate">{previewHost(project.preview)}</span>
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                strokeWidth={1.8}
                aria-hidden
                className="size-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
              />
            </a>
          )}
        </>
      }
      actions={
        canEditProject(user, project) && (
          <>
            <Button variant="outline" asChild>
              <Link href={`/portal/projects/${project.id}/edit`}>
                <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} data-icon="inline-start" />
                {t.edit}
              </Link>
            </Button>
            <DeleteProject projectId={project.id} name={project.name} studio={admin} />
          </>
        )
      }
      aside={
        <>
          <DetailList items={details} />
          <Suspense fallback={<SectionSkeleton rows={2} />}>
            <MoneySummary projectId={project.id} price={project.acceptedAt || !early ? project.price : null} />
          </Suspense>
          <Suspense fallback={<SectionSkeleton rows={2} />}>
            <LatestMessage projectId={project.id} />
          </Suspense>
          <Suspense fallback={<ActivitySkeleton />}>
            <ActivityCard project={{ id: project.id, createdAt: project.createdAt, client: project.client }} lang={lang} />
          </Suspense>
        </>
      }
    >
      <div className="flex flex-col gap-6">
        <ReadProject projectId={project.id} />

        <Suspense fallback={null}>
          <NeedsYou projectId={project.id} />
        </Suspense>

        {project.status === "PROPOSAL" && !admin && (
          <ProposalPanel projectId={project.id} sent={formatDate(project.proposalAt, lang)} {...terms} />
        )}

        {project.status === "REVIEW" && !admin && (
          <ReviewPanel projectId={project.id} milestone={current} preview={project.preview && previewHost(project.preview)} />
        )}

        {stage}

        {early && admin && (
          <ProposalEditor
            projectId={project.id}
            out={project.status === "PROPOSAL"}
            price={project.price === null ? "" : (project.price / 100).toFixed(2)}
            scope={project.proposal ?? ""}
            deadline={toDay(project.deadline ?? project.wish)}
          />
        )}

        <Suspense fallback={<SectionSkeleton rows={2} />}>
          <Requests project={{ id: project.id, name: project.name, status: project.status }} admin={admin} editable={canEditProject(user, project)} />
        </Suspense>

        <h2 className="mt-6 text-[13px] font-medium tracking-[0.06em] text-muted-foreground uppercase">{t.reference}</h2>

        <Card className="gap-0 py-1">
          <CardContent className="px-6">
            <Accordion type="multiple" defaultValue={early ? ["brief"] : []} className="divide-y divide-border">
              {!early && project.proposal && (
                <ReferenceItem value="scope" title={o.scope} meta={o.acceptedOn(formatDate(project.acceptedAt, lang) ?? "")}>
                  <p className="max-w-[68ch] text-[16px] leading-relaxed whitespace-pre-line">{project.proposal}</p>
                </ReferenceItem>
              )}
              <ReferenceItem value="brief" title={t.brief}>
                <div className="flex flex-col gap-5">
                  {!admin && !canEditProject(user, project) && (
                    <p className="max-w-[62ch] text-[15px] text-pretty text-muted-foreground">{STAGE[lang].locked}</p>
                  )}
                  <p className="max-w-[68ch] text-[16px] leading-relaxed whitespace-pre-line">{project.summary}</p>
                  {goals.length > 0 && (
                    <div>
                      <p className="text-[15px] text-muted-foreground">{t.goals}</p>
                      {goals.length === 1 ? (
                        <p className="mt-2 max-w-[68ch] text-[16px] leading-relaxed">{goals[0]}</p>
                      ) : (
                        <ul className="mt-2 flex max-w-[68ch] flex-col gap-2 text-[16px] leading-relaxed">
                          {goals.map((goal) => (
                            <li key={goal} className="flex gap-3">
                              <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-foreground/40" />
                              {goal}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </ReferenceItem>
              <Suspense fallback={null}>
                <FilesItem projectId={project.id} />
              </Suspense>
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </PortalPage>
  );
}

function ReferenceItem({ value, title, meta, children }: { value: string; title: string; meta?: string; children: React.ReactNode }) {
  return (
    <AccordionItem value={value}>
      <AccordionTrigger className="group gap-4 py-4.5">
        <span className="text-[16px] font-medium">{title}</span>
        <span className="ml-auto flex items-center gap-3 text-[14px] text-muted-foreground">
          {meta}
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={1.8}
            aria-hidden
            className="size-4 transition-transform duration-300 group-data-[state=open]:rotate-180 motion-reduce:transition-none"
          />
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <div className="pb-5">{children}</div>
      </AccordionContent>
    </AccordionItem>
  );
}

function ClientMilestones({
  milestones,
  status,
  lang,
}: {
  milestones: { id: string; title: string; description: string | null; status: MilestoneStatus; dueDate: Date | null }[];
  status: ProjectStatus;
  lang: Lang;
}) {
  const p = PORTAL[lang];
  const t = PROJECT[lang];
  const { done, total, percent } = progress(milestones);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-[16px] font-medium">{p.milestones}</h3>
          {total > 0 && <span className="text-[14px] text-muted-foreground tabular-nums">{t.done(done, total)}</span>}
        </div>
        {total > 0 && <Progress value={percent} aria-label={p.complete(percent)} />}
      </div>
      {total === 0 ? (
        <EmptyNote icon={Flag02Icon}>{p.planned}</EmptyNote>
      ) : (
        <ol className="flex flex-col">
          {milestones.map((milestone, index) => {
            const last = index === milestones.length - 1;
            const active = milestone.status === "IN_PROGRESS";
            const date = formatDate(milestone.dueDate, lang);
            return (
              <li key={milestone.id} className="relative flex gap-4 pb-5 last:pb-0">
                {!last && <span aria-hidden className="absolute top-7 bottom-1 left-2.75 w-px bg-border" />}
                <MilestoneIcon status={milestone.status} className="mt-0.5" />
                <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <p className={cn("text-[16px]", active ? "font-medium" : milestone.status === "UPCOMING" ? "text-muted-foreground" : "text-ink/80")}>
                      {milestone.title}
                    </p>
                    {milestone.description && <p className="mt-1 text-[15px] text-muted-foreground">{milestone.description}</p>}
                  </div>
                  <p className={cn("shrink-0 text-[14px] tabular-nums", active ? "text-foreground" : "text-muted-foreground")}>
                    {active && status === "REVIEW" ? PROJECT_REQUESTS[lang].waitingReview : (date ?? (active ? LABELS[lang].milestone.IN_PROGRESS : null))}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}

const SHOWN_REQUESTS = 4;

function CardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-normal text-muted-foreground transition-[color,scale] duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:scale-97 active:duration-75 motion-reduce:active:scale-100"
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

async function NeedsYou({ projectId }: { projectId: string }) {
  const [lang, { admin, invoices, requests }, { unread }] = await Promise.all([getLang(), getProjectDue(projectId), getConversation(projectId)]);
  const t = PROJECT_SIDE[lang];
  const items = [
    ...invoices.map((invoice) => {
      const amount = formatMoney(invoice.cents, lang);
      const check = admin && invoice.reportedAt;
      return {
        key: invoice.id,
        href: "/portal/invoices",
        title: check
          ? t.checkPayment(invoice.number, amount)
          : invoice.overdue
            ? t.overdue(invoice.number, amount)
            : t.payInvoice(invoice.number, amount, formatDate(invoice.dueDate, lang) ?? ""),
        go: check ? t.go.check : t.go.invoice,
        urgent: !check && invoice.overdue,
      };
    }),
    ...(unread > 0 ? [{ key: "messages", href: `/portal/messages?project=${projectId}`, title: t.newMessages(unread), go: t.go.read, urgent: false }] : []),
    ...(requests > 0 ? [{ key: "requests", href: `/portal/requests?project=${projectId}&status=OPEN`, title: t.newRequests(requests), go: t.go.open, urgent: false }] : []),
  ];
  if (items.length === 0) return null;

  return (
    <Card className="gap-4 py-6 ring-1 ring-[#5b84f1]/35">
      <CardHeader className="px-6">
        <CardTitle className="flex items-center gap-2.5">
          <span aria-hidden className="size-2 rounded-full bg-[#5b84f1]" />
          {t.needs}
          <span className="font-normal text-muted-foreground tabular-nums">{items.length}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="px-6">
        <ul className="-my-1 flex flex-col divide-y divide-border">
          {items.map((item) => (
            <li key={item.key}>
              <Link
                href={item.href}
                className="group flex items-center justify-between gap-6 py-3 outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className={cn("min-w-0 text-[16px] font-medium transition-opacity group-hover:opacity-70", item.urgent && "text-destructive")}>
                  {item.title}
                </span>
                <span className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-secondary px-3.5 text-[14px] font-medium transition-colors group-hover:bg-foreground/10">
                  {item.go}
                  <HugeiconsIcon
                    icon={ArrowRight02Icon}
                    strokeWidth={1.8}
                    aria-hidden
                    className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

async function MoneySummary({ projectId, price }: { projectId: string; price: number | null }) {
  const [invoices, lang] = await Promise.all([
    prisma.invoice.findMany({ where: { projectId }, select: { cents: true, status: true } }),
    getLang(),
  ]);
  if (price === null && invoices.length === 0) return null;
  const t = MONEY[lang];
  const s = PROJECT_SIDE[lang];
  const invoiced = invoices.reduce((sum, invoice) => sum + invoice.cents, 0);
  const paid = invoices.filter((invoice) => invoice.status === "PAID").reduce((sum, invoice) => sum + invoice.cents, 0);
  const percent = price ? Math.min(100, Math.round((paid / price) * 100)) : null;
  const rows = [
    { label: t.invoiced, value: invoiced },
    ...(invoiced > paid ? [{ label: t.open, value: invoiced - paid }] : []),
    ...(price !== null && price > invoiced ? [{ label: t.left, value: price - invoiced }] : []),
  ];

  return (
    <Card size="sm" className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle className="flex items-baseline justify-between gap-4">
          {t.title}
          <CardLink href="/portal/invoices">{t.all}</CardLink>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-[14px] text-muted-foreground">{t.paid}</span>
          <span className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-serif text-[26px] leading-none tracking-[-0.01em] tabular-nums">{formatMoney(paid, lang)}</span>
            {price !== null && <span className="text-[14px] text-muted-foreground tabular-nums">{s.of(formatMoney(price, lang))}</span>}
          </span>
        </div>
        {percent !== null && <Progress value={percent} aria-label={t.paidOf(percent)} />}
        <dl className="flex flex-col gap-2 text-[14px]">
          {rows.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd className="tabular-nums">{formatMoney(row.value, lang)}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}

async function LatestMessage({ projectId }: { projectId: string }) {
  const [{ messages, unread }, lang] = await Promise.all([getConversation(projectId), getLang()]);
  const t = MESSAGES[lang];
  const s = PROJECT_SIDE[lang];
  const last = messages.at(-1);
  const href = `/portal/messages?project=${projectId}`;

  return (
    <Card size="sm" className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span className="flex items-center gap-2">
            {t.title}
            {unread > 0 && (
              <span className="inline-flex h-5.5 items-center rounded-full bg-[#5b84f1] px-2 text-[12px] font-medium text-white tabular-nums">
                {t.new(unread)}
              </span>
            )}
          </span>
          <CardLink href={href}>{s.allMessages}</CardLink>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 px-5">
        {last ? (
          <div className="flex flex-col gap-1">
            <p className="text-[13px] text-muted-foreground">
              {last.mine ? t.you : last.author} · {last.day}, {last.clock}
            </p>
            <p className="line-clamp-3 text-[15px] text-pretty wrap-break-word">{last.body || last.files.map((file) => file.name).join(", ")}</p>
          </div>
        ) : (
          <p className="text-[15px] text-muted-foreground">{s.noMessages}</p>
        )}
        <Button variant="outline" size="sm" className="self-start" asChild>
          <Link href={href}>
            <HugeiconsIcon icon={BubbleChatIcon} strokeWidth={1.8} data-icon="inline-start" />
            {last ? s.reply : s.write}
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

async function FilesItem({ projectId }: { projectId: string }) {
  const [files, lang] = await Promise.all([
    prisma.attachment.findMany({
      where: { OR: [{ message: { projectId } }, { request: { projectId } }, { comment: { request: { projectId } } }] },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, size: true },
    }),
    getLang(),
  ]);
  if (files.length === 0) return null;
  const t = PROJECT_FILES[lang];

  return (
    <ReferenceItem value="files" title={t.title} meta={t.count(files.length)}>
      <p className="mb-4 text-[15px] text-muted-foreground">{t.detail}</p>
      <AttachedFiles files={files} />
    </ReferenceItem>
  );
}

async function Requests({
  project,
  admin,
  editable,
}: {
  project: { id: string; name: string; status: ProjectStatus };
  admin: boolean;
  editable: boolean;
}) {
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
  const allowed = acceptsRequests(project.status);

  if (!allowed && requests.length === 0) {
    return (
      <Card className="gap-5 py-6">
        <CardHeader className="px-6">
          <CardTitle>{t.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5 px-6">
          <EmptyNote icon={Task01Icon}>
            <p className="mx-auto max-w-[46ch]">{admin ? t.notYetStudio : t.notYetClient}</p>
          </EmptyNote>
          {!admin && (
            <div className="flex flex-wrap justify-center gap-2">
              {editable && (
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/portal/projects/${project.id}/edit`}>
                    <HugeiconsIcon icon={PencilEdit02Icon} strokeWidth={1.8} data-icon="inline-start" />
                    {t.editBrief}
                  </Link>
                </Button>
              )}
              <Button variant="outline" size="sm" asChild>
                <Link href={`/portal/messages?project=${project.id}`}>
                  <HugeiconsIcon icon={BubbleChatIcon} strokeWidth={1.8} data-icon="inline-start" />
                  {t.sendMessage}
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  const create = allowed && !admin;
  const extra = open.length > SHOWN_REQUESTS || done > 0;

  return (
    <Card className="gap-5 py-6">
      <CardHeader className="px-6">
        <CardTitle className="flex items-baseline justify-between gap-4">
          <span>{t.title}</span>
          {requests.length > 0 && (
            <Link
              href={`/portal/requests?project=${project.id}`}
              className="group inline-flex shrink-0 items-center gap-1.5 rounded-sm text-[15px] font-normal text-muted-foreground transition-[color,scale] duration-200 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:scale-97 active:duration-75 motion-reduce:active:scale-100"
            >
              {t.all}
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                strokeWidth={1.8}
                aria-hidden
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
              />
            </Link>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-5 px-6">
        {open.length === 0 ? (
          <EmptyNote icon={Task01Icon} className="py-1">
            {requests.length === 0 ? t.empty : t.noneOpen}
          </EmptyNote>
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
        {(create || extra) && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {create ? <NewRequest projects={[project]} variant="outline" size="sm" /> : <span />}
            {extra && (
              <span className="text-[14px] text-muted-foreground">
                {open.length > SHOWN_REQUESTS && `+${open.length - SHOWN_REQUESTS}`}
                {open.length > SHOWN_REQUESTS && done > 0 && " · "}
                {done > 0 && t.done(done)}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProjectSkeleton() {
  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <div className="w-full max-w-md">
        <HeaderSkeleton />
      </div>
      <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(300px,26rem)] xl:gap-x-10">
        <div className="flex flex-col gap-6">
          <StageSkeleton />
          <SectionSkeleton rows={2} />
        </div>
        <div className="flex flex-col gap-6">
          <DetailsSkeleton />
          <SectionSkeleton rows={2} />
          <ActivitySkeleton />
        </div>
      </div>
    </div>
  );
}
