import { Card, CardContent } from "@/components/ui/card";
import type { ProjectStatus } from "@/generated/prisma/enums";
import type { Lang } from "@/lib/i18n";
import { formatDate, STATUS_TONE } from "@/lib/project-meta";
import { STAGE } from "@/text/portal";
import { cn } from "cn";

const STEPS = ["REQUESTED", "PROPOSAL", "ACTIVE", "REVIEW", "COMPLETED"] as const;

const CLIENT_TURN: ProjectStatus[] = ["PROPOSAL", "REVIEW"];

export function StageCard({
  status,
  statusAt,
  milestone,
  next,
  admin,
  lang,
}: {
  status: ProjectStatus;
  statusAt: Date | null;
  milestone: string | null;
  next: string | null;
  admin: boolean;
  lang: Lang;
}) {
  const t = STAGE[lang];
  const at = STEPS.indexOf(status === "PAUSED" ? "ACTIVE" : status);
  const [title, fallback] = (admin ? t.studio : t.client)[status];
  const clientTurn = CLIENT_TURN.includes(status);
  const yours = admin ? !clientTurn && status !== "COMPLETED" && status !== "PAUSED" : clientTurn;
  const owner = status === "COMPLETED" || status === "PAUSED" ? null : yours ? t.yourTurn : admin ? t.clientTurn : t.studioTurn;
  const detail = status !== "ACTIVE" ? fallback : milestone ? t.now(milestone) : next ? t.next(next) : fallback;
  const since = statusAt && status !== "REQUESTED" ? t.since(formatDate(statusAt, lang)) : null;
  const tone = STATUS_TONE[status];

  return (
    <Card className="gap-0 py-6">
      <CardContent className="flex flex-col gap-6 px-6">
        <ol aria-label={t.label} className="grid grid-cols-5 gap-1.5">
          {STEPS.map((step, index) => {
            const current = index === at;
            const done = index < at || status === "COMPLETED";
            return (
              <li key={step} aria-current={current ? "step" : undefined} className="flex min-w-0 flex-col gap-2">
                <span
                  aria-hidden
                  className={cn(
                    "h-1 rounded-full",
                    current ? cn("bg-(--tone)", tone) : done ? "bg-foreground/70" : "bg-foreground/10",
                  )}
                />
                <span
                  className={cn(
                    "truncate text-[13px] sm:text-[14px]",
                    current ? "font-medium text-foreground" : done ? "text-foreground/70" : "text-muted-foreground",
                    "max-sm:sr-only",
                  )}
                >
                  {t.steps[step]}
                  {current && <span className="sr-only"> ({t.current})</span>}
                  {done && !current && <span className="sr-only"> ({t.done})</span>}
                </span>
              </li>
            );
          })}
        </ol>
        <div className="flex flex-col gap-1.5">
          <span aria-hidden className="-mt-3 mb-2 text-[13px] text-muted-foreground sm:hidden">
            {t.steps[STEPS[at]]} · {at + 1}/{STEPS.length}
          </span>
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
          <p className="text-[20px] leading-snug font-medium tracking-[-0.01em] text-balance">{title}</p>
          <p className="max-w-[62ch] text-[15px] text-pretty text-muted-foreground sm:text-[16px]">
            {detail}
            {since && ` ${since}`}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
