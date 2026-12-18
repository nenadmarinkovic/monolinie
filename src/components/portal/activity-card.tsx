import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Clock01Icon } from "@hugeicons/core-free-icons";
import { getActivity } from "@/lib/activity";
import type { Lang } from "@/lib/i18n";
import { activitySentence } from "@/lib/notification-text";
import { formatDate } from "@/lib/project-meta";
import { ACTIVITY } from "@/text/portal";
import { cn } from "cn";
import { EmptyNote } from "@/components/portal/empty-note";

const SHOWN = 6;

type Row = Awaited<ReturnType<typeof getActivity>>[number];

function Item({ row, lang, earlier }: { row: Row; lang: Lang; earlier: boolean }) {
  return (
    <li className={cn("group/item relative flex gap-4 pb-5 last:pb-0", earlier && "hidden group-has-checked/activity:flex")}>
      <span aria-hidden className="absolute top-4 -bottom-0.5 left-[3.5px] w-px bg-border group-last/item:hidden" />
      <span aria-hidden className="mt-[0.55em] size-2 shrink-0 rounded-full bg-foreground/25" />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="min-w-0 text-[15px] text-pretty">{activitySentence(row, lang)}</p>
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

  return (
    <Card size="sm" className="gap-4 py-5">
      <CardHeader className="px-5">
        <CardTitle>{t.title}</CardTitle>
      </CardHeader>
      <CardContent className="px-5">
        {rows.length === 0 ? (
          <EmptyNote icon={Clock01Icon}>{t.empty}</EmptyNote>
        ) : (
          <div className="group/activity flex flex-col">
            <ol className="flex flex-col">
              {rows.map((row, index) => (
                <Item key={row.id} row={row} lang={lang} earlier={index >= SHOWN} />
              ))}
            </ol>
            {rows.length > SHOWN && (
              <label className="mt-5 w-fit cursor-pointer rounded-sm text-[15px] font-medium text-muted-foreground transition-colors select-none hover:text-foreground has-focus-visible:ring-3 has-focus-visible:ring-ring group-has-checked/activity:hidden">
                <input type="checkbox" className="sr-only" />
                {t.more(rows.length - SHOWN)}
              </label>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
