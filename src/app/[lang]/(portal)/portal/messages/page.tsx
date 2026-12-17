import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { EmptyState, PortalPage } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getLang, getText } from "@/lib/lang";
import { getConversations, messageTime } from "@/lib/messages";
import { MESSAGES } from "@/text/portal";
import { cn } from "cn";

export async function generateMetadata(): Promise<Metadata> {
  return { title: `${(await getText(MESSAGES)).title} · Monolinie` };
}

export default async function MessagesPage() {
  const t = await getText(MESSAGES);

  return (
    <PortalPage title={t.title} description={t.description}>
      <Suspense fallback={<Skeleton className="h-60 rounded-[20px]" />}>
        <Conversations />
      </Suspense>
    </PortalPage>
  );
}

async function Conversations() {
  const { user, conversations } = await getConversations();
  const admin = user.role === "ADMIN";
  const lang = await getLang();
  const t = MESSAGES[lang];
  const time = messageTime(user.timeZone, lang);

  if (conversations.length === 0) {
    return <EmptyState>{admin ? t.empty : t.emptyNoProject}</EmptyState>;
  }

  return (
    <Card className="py-6">
      <CardContent className="px-6">
        <ul className="-my-4 flex flex-col divide-y divide-border">
          {conversations.map(({ id, name, client, last, unread }) => (
            <li key={id}>
              <Link
                href={`/portal/projects/${id}?show=messages`}
                className="group flex items-start justify-between gap-6 rounded-sm py-4 outline-none focus-visible:ring-3 focus-visible:ring-ring"
              >
                <span className="min-w-0">
                  <span className="block truncate text-[16px] font-medium transition-opacity group-hover:opacity-70 sm:text-[17px]">
                    {name}
                    {admin && <span className="font-normal text-muted-foreground"> · {client.company ?? client.name}</span>}
                  </span>
                  {last ? (
                    <>
                      <span className={cn("mt-1 line-clamp-2 text-[15px] leading-relaxed wrap-anywhere", unread ? "text-foreground" : "text-muted-foreground")}>
                        {last.authorId === user.id ? t.you : last.author.name.split(" ")[0]}: {last.body || last.files.map((file) => file.name).join(", ")}
                      </span>
                      <span className="mt-1 block text-[14px] text-muted-foreground tabular-nums">{time(last.createdAt)}</span>
                    </>
                  ) : (
                    <span className="mt-1 block text-[15px] text-muted-foreground">{t.none}</span>
                  )}
                </span>
                {unread > 0 && <Badge className="mt-0.5 h-6 px-2.5">{t.new(unread)}</Badge>}
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
