import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { getActivity } from "@/lib/activity";
import type { Lang } from "@/lib/i18n";
import { activitySentence } from "@/lib/notification-text";
import { formatDate } from "@/lib/project-meta";
import { ACTIVITY } from "@/text/portal";
import { EmptyNote } from "@/components/portal/empty-note";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowText } from "@/components/portal/arrow-text";

const SHOWN = 4;

type Row = Awaited<ReturnType<typeof getActivity>>[number];

function Item({ row, lang }: { row: Row; lang: Lang }) {
  return (
    <li className="group/item relative flex gap-4 pb-5 last:pb-0">
      <span aria-hidden className="absolute top-4 -bottom-0.5 left-[3.5px] w-px bg-border group-last/item:hidden" />
      <span aria-hidden className="mt-[0.55em] size-2 shrink-0 rounded-full bg-foreground/25" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="min-w-0 text-[15px] text-pretty"><ArrowText text={activitySentence(row, lang)} /></p>
        <time dateTime={row.createdAt.toISOString()} className="text-[13px] text-muted-foreground tabular-nums">
          {formatDate(row.createdAt, lang)}
        </time>
      </div>
    </li>
  );
}

export async function ActivityCard({ project, lang }: { project: { id: string; createdAt: Date; client: { name: string } }; lang: Lang }) {
  const rows = await getActivity(project);
  const t = ACTIVITY[lang];
  const list = (
    <ol className="flex flex-col">
      {rows.map((row) => (
        <Item key={row.id} row={row} lang={lang} />
      ))}
    </ol>
  );

  return (
    <Card size="sm" className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle>{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="px-5">
        {rows.length === 0 ? (
          <EmptyNote icon={Clock01Icon}>{t.empty}</EmptyNote>
        ) : rows.length > SHOWN ? (
          <ScrollArea className="-mr-3 h-76 [&>[data-slot=scroll-area-viewport]]:mask-[linear-gradient(to_bottom,black_calc(100%-3rem),transparent)]">
            <div tabIndex={0} role="region" aria-label={t.title} className="rounded-sm pr-4 pb-8 outline-none focus-visible:ring-3 focus-visible:ring-ring">
              {list}
            </div>
          </ScrollArea>
        ) : (
          list
        )}
      </CardContent>
    </Card>
  );
}
