import { Card, CardContent } from "@/components/ui/card";
import type { ProjectStatus } from "@/generated/prisma/enums";
import type { Lang } from "@/lib/i18n";
import { formatDate } from "@/lib/project-meta";
import { STAGE } from "@/text/portal";
import { cn } from "cn";

const STEPS = ["REQUESTED", "PROPOSAL", "ACTIVE", "REVIEW", "COMPLETED"] as const;

const CLIENT_TURN: ProjectStatus[] = ["PROPOSAL", "REVIEW"];

export function stageLine({
  status,
  declined,
  admin,
  milestone,
  next,
  lang,
}: {
  status: ProjectStatus;
  declined: boolean;
  admin: boolean;
  milestone: string | null;
  next: string | null;
  lang: Lang;
}) {
  const t = STAGE[lang];
  const [title] = status === "REQUESTED" && declined ? (admin ? t.declined.studio : t.declined.client) : (admin ? t.studio : t.client)[status];
  const clientTurn = CLIENT_TURN.includes(status);
  const yours = admin ? !clientTurn && status !== "COMPLETED" && status !== "PAUSED" : clientTurn;
  const owner = status === "COMPLETED" || status === "PAUSED" ? null : yours ? t.yourTurn : admin ? t.clientTurn : t.studioTurn;
  const step = status === "ACTIVE" && milestone ? { label: t.nowLabel, title: milestone, milestone: "IN_PROGRESS" as const } : status === "ACTIVE" && next ? { label: t.nextLabel, title: next, milestone: "UPCOMING" as const } : { label: null, title, milestone: null };
  return { owner, yours, ...step };
}

export function StageCard({
  status,
  statusAt,
  milestone,
  next,
  declined,
  note,
  admin,
  lang,
  children,
}: {
  children?: React.ReactNode;
  declined: boolean;
  note: string | null;
  status: ProjectStatus;
  statusAt: Date | null;
  milestone: string | null;
  next: string | null;
  admin: boolean;
  lang: Lang;
}) {
  const t = STAGE[lang];
  const at = STEPS.indexOf(status === "PAUSED" ? "ACTIVE" : status);
  const [title, fallback] =
    status === "REQUESTED" && declined ? (admin ? t.declined.studio : t.declined.client) : (admin ? t.studio : t.client)[status];
  const clientTurn = CLIENT_TURN.includes(status);
  const yours = admin ? !clientTurn && status !== "COMPLETED" && status !== "PAUSED" : clientTurn;
  const owner = status === "COMPLETED" || status === "PAUSED" ? null : yours ? t.yourTurn : admin ? t.clientTurn : t.studioTurn;
  const detail =
    status === "PAUSED" && note ? t.reason(note) : status !== "ACTIVE" ? fallback : milestone ? t.now(milestone) : next ? t.next(next) : fallback;
  const since = statusAt && status !== "REQUESTED" ? t.since(formatDate(statusAt, lang)) : null;

  return (
    <Card className="gap-0 py-6">
      <CardContent className="flex flex-col gap-6 px-6">
        <div className="flex flex-col gap-2">
          {owner && (
            <span
              className={cn(
                "inline-flex w-fit items-center gap-2 text-[13px] font-medium tracking-[0.06em] uppercase",
                yours ? "text-foreground" : "text-muted-foreground",
              )}
            >
              <span aria-hidden className={cn("size-1.5 rounded-full", yours ? "bg-[#5b84f1]" : "bg-muted-foreground/50")} />
              {owner}
            </span>
          )}
          <p className="text-[22px] leading-snug font-medium tracking-[-0.015em] text-balance">{title}</p>
          <p className="max-w-[62ch] text-[15px] text-pretty text-muted-foreground sm:text-[16px]">
            {since ? `${detail}${/[.!?]$/.test(detail) ? "" : "."} ${since}` : detail}
          </p>
        </div>
        <ol aria-label={t.label} className="flex">
          {STEPS.map((step, index) => {
            const current = index === at && status !== "COMPLETED";
            const reached = index <= at || status === "COMPLETED";
            const done = reached && !current;
            return (
              <li key={step} aria-current={current ? "step" : undefined} className="flex flex-1 flex-col gap-2.5">
                <span aria-hidden className={cn("h-1", index === 0 && "rounded-l-full", index === STEPS.length - 1 && "rounded-r-full", reached ? "bg-ink" : "bg-ink/12")} />
                <span
                  className={cn(
                    "pr-2 text-[12px] leading-tight whitespace-nowrap sm:text-[14px]",
                    current ? "font-medium text-ink" : done ? "text-ink/75" : "text-muted-foreground/75",
                  )}
                >
                  {t.steps[step]}
                  {current && <span className="sr-only"> ({t.current})</span>}
                  {done && <span className="sr-only"> ({t.done})</span>}
                </span>
              </li>
            );
          })}
        </ol>
        {children && <div className="border-t border-border pt-6">{children}</div>}
      </CardContent>
    </Card>
  );
}
