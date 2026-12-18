import type { NotificationKind, ProjectStatus } from "@/generated/prisma/enums";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { LABELS } from "@/text/labels";
import { NOTIFICATIONS } from "@/text/portal";

export const PROJECT_KINDS: NotificationKind[] = ["STATUS", "MILESTONE", "BRIEF", "APPROVED", "CHANGES"];
export const REQUEST_KINDS: NotificationKind[] = ["REQUEST_NEW", "REQUEST_DONE"];
export const INVOICE_KINDS: NotificationKind[] = ["INVOICE"];

type NoticeText = { kind: NotificationKind; subject: string | null; status: string | null; actor: string | null; count: number };
type NoticeLink = { kind: NotificationKind; project: { id: string } };

export function sentence(item: NoticeText, lang: Lang) {
  const t = NOTIFICATIONS[lang];
  const actor = item.actor ?? t.someone;
  const subject = item.subject ?? "";
  switch (item.kind) {
    case "STATUS":
      if (item.status === "REVIEW") return t.review;
      if (item.status === "PROPOSAL") return t.proposal;
      if (item.status === "COMPLETED") return t.completed;
      return t.status(LABELS[lang].status[item.status as ProjectStatus] ?? item.status ?? "");
    case "MILESTONE":
      return item.status === "DONE" ? t.done(subject) : t.started(subject);
    case "MESSAGE":
      return t.message(actor, item.count);
    case "REQUEST_NEW":
      return t.requestNew(actor, subject);
    case "REQUEST_DONE":
      return t.requestDone(subject);
    case "INVOICE":
      return t.invoice(subject);
    case "BRIEF":
      return t.brief(actor);
    case "APPROVED":
      return t.approved(actor, item.subject);
    case "CHANGES":
      return t.changes(actor);
  }
}

export function notificationHref(item: NoticeLink) {
  const project = item.project.id;
  if (item.kind === "MESSAGE" || item.kind === "CHANGES") return `/portal/messages?project=${project}`;
  if (item.kind === "REQUEST_NEW" || item.kind === "REQUEST_DONE") return "/portal/requests";
  if (item.kind === "INVOICE") return "/portal/invoices";
  return `/portal/projects/${project}`;
}

const STEPS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["minute", 60],
  ["hour", 60],
  ["day", 24],
  ["week", 7],
];

export function ago(iso: string, lang: Lang) {
  const format = new Intl.RelativeTimeFormat(DATE_LOCALE[lang], { numeric: "auto", style: "short" });
  let value = (new Date(iso).getTime() - Date.now()) / 60_000;
  if (Math.abs(value) < 1) return NOTIFICATIONS[lang].now;
  for (const [unit, next] of STEPS) {
    if (Math.abs(value) < next || unit === "week") return format.format(Math.round(value), unit);
    value /= next;
  }
  return "";
}

