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
  milestones,
  admin,
  lang,
}: {
  declined: boolean;
  note: string | null;
  milestones: { done: number; total: number };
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
  const count = milestones.total > 0 && ["ACTIVE", "REVIEW", "PAUSED"].includes(status) ? t.milestones(milestones.done, milestones.total) : null;
  const since = statusAt && status !== "REQUESTED" ? t.since(formatDate(statusAt, lang)) : null;

  return (
    <Card className="gap-0 py-6">
      <CardContent className="flex flex-col gap-6 px-6">
        <ol aria-label={t.label} className="grid grid-cols-5 [--number:26px] sm:[--number:30px]">
          {STEPS.map((step, index) => {
            const current = index === at && status !== "COMPLETED";
            const reached = index <= at || status === "COMPLETED";
            const done = reached && !current;
            return (
              <li key={step} aria-current={current ? "step" : undefined} className="relative flex min-w-0 flex-col items-center px-1 text-center">
                <span
                  aria-hidden
                  className={cn(
                    "font-serif text-(length:--number) leading-none tracking-[-0.02em] lining-nums",
                    reached ? "text-ink" : "text-muted-foreground/55",
                  )}
                >
                  {index + 1}
                </span>
                <span
                  className={cn(
                    "mt-2.5 text-[13px] leading-tight text-balance sm:text-[14px]",
                    current ? "font-medium text-ink" : done ? "text-ink/80" : "text-muted-foreground/75",
                  )}
                >
                  {t.steps[step]}
                  {current && <span className="sr-only"> ({t.current})</span>}
                  {done && <span className="sr-only"> ({t.done})</span>}
                </span>
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      "absolute top-[calc(var(--number)*0.5)] left-[calc(50%+var(--number)*0.6)] h-px w-[calc(100%-var(--number)*1.2)]",
                      index < at || status === "COMPLETED" ? "bg-ink" : "bg-ink/12",
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col gap-1.5">
          {(owner || count) && (
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              {owner && (
                <span
                  className={cn(
                    "w-fit text-[13px] font-medium tracking-[0.06em] uppercase",
                    yours ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {owner}
                </span>
              )}
              {count && <span className="text-[14px] text-muted-foreground tabular-nums">{count}</span>}
            </div>
          )}
          <p className="text-[20px] leading-snug font-medium tracking-[-0.01em] text-balance">{title}</p>
          <p className="max-w-[62ch] text-[15px] text-pretty text-muted-foreground sm:text-[16px]">
            {since ? `${detail}${/[.!?]$/.test(detail) ? "" : "."} ${since}` : detail}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
