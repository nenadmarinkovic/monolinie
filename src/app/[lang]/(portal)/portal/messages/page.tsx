import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft02Icon, ArrowRight02Icon, BubbleChatIcon } from "@hugeicons/core-free-icons";
import { Conversation } from "@/components/portal/conversation";
import { ConversationListSkeleton, HeaderSkeleton, ThreadSkeleton } from "@/components/portal/skeletons";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { getLang, getText } from "@/lib/lang";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { acceptsRequests } from "@/lib/project-meta";
import { getConversation, getConversations } from "@/lib/messages";
import { MESSAGES } from "@/text/portal";
import { cn } from "cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(MESSAGES)).title} · Monolinie` };
}

type Search = PageProps<"/[lang]/portal/messages">["searchParams"];

export default function MessagesPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<MessagesSkeleton />}>
      <Messages searchParams={searchParams} />
    </Suspense>
  );
}

async function Messages({ searchParams }: { searchParams: Search }) {
  const [{ project }, { user, conversations }, lang] = await Promise.all([searchParams, getConversations(), getLang()]);
  const t = MESSAGES[lang];
  const admin = user.role === "ADMIN";
  const shortTime = dayOrTime(user.timeZone, lang);
  const picked = typeof project === "string" ? conversations.find((conversation) => conversation.id === project) : undefined;
  const selected = picked ?? conversations[0];

  if (!selected) {
    return (
      <PortalPage title={t.title} description={t.description}>
        <EmptyState icon={BubbleChatIcon}>{admin ? t.empty : t.emptyNoProject}</EmptyState>
      </PortalPage>
    );
  }

  const list = (
    <Card size="sm" className={cn("py-2", picked && "max-lg:hidden")}>
      <CardContent className="px-5">
        <nav aria-label={t.list}>
          <ul className="divide-y divide-border text-[15px]">
            {conversations.map(({ id, name, client, last, unread }) => {
              const current = id === selected.id;
              return (
                <li key={id}>
                  <Link
                    href={`/portal/messages?project=${id}`}
                    scroll={false}
                    aria-current={current ? "page" : undefined}
                    className="group flex min-h-12 flex-col justify-center gap-0.5 py-2.5 outline-none focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    <span className="flex items-baseline justify-between gap-4">
                      <span
                        className={cn(
                          "flex min-w-0 items-center gap-2 transition-colors",
                          current ? "lg:font-medium lg:text-foreground" : "lg:text-muted-foreground lg:group-hover:text-foreground",
                        )}
                      >
                        <span className="truncate">
                          {name}
                          {admin && <span className="font-normal text-muted-foreground"> · {client.company ?? client.name}</span>}
                        </span>
                        {unread > 0 && (
                          <span className="size-2 shrink-0 rounded-full bg-[#5b84f1]">
                            <span className="sr-only">{t.new(unread)}</span>
                          </span>
                        )}
                      </span>
                      {last && <span className="shrink-0 text-[13px] text-muted-foreground tabular-nums">{shortTime(last.createdAt)}</span>}
                    </span>
                    <span className={cn("truncate text-[14px]", unread ? "text-foreground" : "text-muted-foreground")}>
                      {last
                        ? `${last.authorId === user.id ? `${t.you}: ` : ""}${last.body || last.files.map((file) => file.name).join(", ")}`
                        : t.none}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </CardContent>
    </Card>
  );

  return (
    <PortalPage asideLeft title={t.title} description={t.description} descriptionClassName={cn(picked && "max-lg:hidden")} aside={list}>
      <div className={cn("flex flex-col gap-4", !picked && "max-lg:hidden")}>
        <Link
          href="/portal/messages"
          scroll={false}
          className="inline-flex items-center gap-1.5 self-start text-[15px] text-muted-foreground transition-colors hover:text-foreground lg:hidden"
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} strokeWidth={1.8} aria-hidden className="size-4" />
          {t.all}
        </Link>
        <Suspense fallback={<ThreadSkeleton />}>
          <Thread
            projectId={selected.id}
            title={admin ? `${selected.name} · ${selected.client.company ?? selected.client.name}` : selected.name}
            open={t.openProject}
            hint={
              !admin && acceptsRequests(selected.status) ? (
                <p className="px-1 text-[14px] text-muted-foreground">
                  {t.change}{" "}
                  <Link
                    href={`/portal/requests?project=${selected.id}`}
                    className="rounded-sm font-medium text-foreground transition-opacity outline-none hover:opacity-70 focus-visible:ring-3 focus-visible:ring-ring"
                  >
                    {t.changeAction}
                  </Link>
                </p>
              ) : null
            }
          />
        </Suspense>
      </div>
    </PortalPage>
  );
}

async function Thread({ projectId, title, open, hint }: { projectId: string; title: string; open: string; hint: React.ReactNode }) {
  const { messages, unread } = await getConversation(projectId);
  return (
    <Conversation
      key={projectId}
      projectId={projectId}
      messages={messages}
      unread={unread}
      title={title}
      hint={hint}
      action={
        <Link
          href={`/portal/projects/${projectId}`}
          className="group inline-flex shrink-0 items-center gap-1.5 text-[15px] font-normal text-muted-foreground transition-[color,scale] duration-200 hover:text-foreground active:scale-97 active:duration-75 motion-reduce:active:scale-100"
        >
          {open}
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            strokeWidth={1.8}
            aria-hidden
            className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
          />
        </Link>
      }
    />
  );
}

function dayOrTime(timeZone: string | null, lang: Lang) {
  const zone = timeZone ?? "Europe/Vienna";
  const day = new Intl.DateTimeFormat("en-CA", { timeZone: zone });
  const clock = new Intl.DateTimeFormat(DATE_LOCALE[lang], { hour: "2-digit", minute: "2-digit", timeZone: zone });
  const date = new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: "numeric", month: "short", timeZone: zone });
  const today = day.format(new Date());
  return (value: Date) => (day.format(value) === today ? clock.format(value) : date.format(value));
}

function MessagesSkeleton() {
  return (
    <div className="flex flex-col gap-10 sm:gap-12">
      <div className="w-full max-w-md">
        <HeaderSkeleton />
      </div>
      <div className="grid items-start gap-x-8 gap-y-6 lg:grid-cols-[minmax(300px,26rem)_minmax(0,1fr)] xl:gap-x-10">
        <ConversationListSkeleton />
        <div className="max-lg:hidden">
          <ThreadSkeleton />
        </div>
      </div>
    </div>
  );
}
