import type { NotificationKind, ProjectStatus } from "@/generated/prisma/enums";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { LABELS } from "@/text/labels";
import { ACTIVITY, NOTIFICATIONS } from "@/text/portal";

export const PROJECT_KINDS: NotificationKind[] = ["STATUS", "MILESTONE", "BRIEF", "APPROVED", "CHANGES", "ACCEPTED", "DECLINED", "PROPOSAL_UPDATED", "BRIEF_EDITED"];
export const REQUEST_KINDS: NotificationKind[] = ["REQUEST_NEW", "REQUEST_STARTED", "REQUEST_DONE", "REQUEST_EDITED", "REQUEST_DELETED"];
export const INVOICE_KINDS: NotificationKind[] = ["INVOICE", "PAYMENT", "PAYMENT_MISSING"];

type NoticeText = { kind: NotificationKind; subject: string | null; status: string | null; actor: string | null; count: number };
type NoticeLink = { kind: NotificationKind; targetId: string | null; project: { id: string } };

export function sentence(item: NoticeText, lang: Lang) {
  const t = NOTIFICATIONS[lang];
  const actor = item.actor ?? t.someone;
  const subject = item.subject ?? "";
  switch (item.kind) {
    case "STATUS":
      if (item.status === "REVIEW") return t.review;
      if (item.status === "PROPOSAL") return t.proposal;
      if (item.status === "COMPLETED") return t.completed;
      if (item.status === "PAUSED") return t.paused(item.subject);
      return t.status(LABELS[lang].status[item.status as ProjectStatus] ?? item.status ?? "");
    case "MILESTONE":
      return item.status === "DONE" ? t.done(subject) : t.started(subject);
    case "MESSAGE":
      return t.message(actor, item.count);
    case "REQUEST_NEW":
      return t.requestNew(actor, subject);
    case "REQUEST_STARTED":
      return t.requestStarted(subject);
    case "REQUEST_DONE":
      return t.requestDone(subject);
    case "INVOICE":
      return item.status === "PAID" ? t.invoicePaid(subject) : t.invoice(subject);
    case "PAYMENT":
      return t.payment(actor, subject);
    case "ACCEPTED":
      return t.accepted(actor);
    case "DECLINED":
      return t.declined(actor);
    case "PROPOSAL_UPDATED":
      return t.proposalUpdated(item.subject?.replace(/^– → /, "") ?? null);
    case "BRIEF_EDITED":
      return t.briefEdited(actor);
    case "REQUEST_EDITED":
      return t.requestEdited(actor, subject);
    case "REQUEST_DELETED":
      return t.requestDeleted(actor, subject);
    case "REQUEST_COMMENT":
      return t.requestComment(actor, subject, item.count);
    case "PAYMENT_MISSING":
      return t.paymentMissing(subject);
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
  if (item.kind === "REQUEST_COMMENT" && item.targetId) return `/portal/requests?request=${item.targetId}`;
  if (item.kind === "REQUEST_COMMENT" || REQUEST_KINDS.includes(item.kind)) return "/portal/requests";
  if (INVOICE_KINDS.includes(item.kind)) return "/portal/invoices";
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


export function activitySentence(item: Omit<NoticeText, "count">, lang: Lang) {
  const t = ACTIVITY[lang];
  const actor = item.actor ?? NOTIFICATIONS[lang].someone;
  const subject = item.subject ?? "";
  switch (item.kind) {
    case "STATUS":
      if (item.status === "REVIEW") return t.review;
      if (item.status === "PROPOSAL") return t.proposal;
      if (item.status === "COMPLETED") return t.completed;
      if (item.status === "PAUSED") return t.paused(item.subject);
      return t.status(LABELS[lang].status[item.status as ProjectStatus] ?? item.status ?? "");
    case "MILESTONE":
      return item.status === "DONE" ? t.done(subject) : t.started(subject);
    case "MESSAGE":
      return t.message(actor);
    case "REQUEST_NEW":
      return t.requestNew(actor, subject);
    case "REQUEST_STARTED":
      return t.requestStarted(subject);
    case "REQUEST_DONE":
      return t.requestDone(subject);
    case "INVOICE":
      return item.status === "PAID" ? t.invoicePaid(subject) : t.invoice(subject);
    case "PAYMENT":
      return t.payment(actor, subject);
    case "BRIEF":
      return t.brief(actor);
    case "APPROVED":
      return t.approved(actor, item.subject);
    case "CHANGES":
      return t.changes(actor);
    case "ACCEPTED":
      return t.accepted(actor);
    case "DECLINED":
      return t.declined(actor);
    case "PROPOSAL_UPDATED":
      return t.proposalUpdated(item.subject?.replace(/^– → /, "") ?? null);
    case "BRIEF_EDITED":
      return t.briefEdited(actor);
    case "REQUEST_EDITED":
      return t.requestEdited(actor, subject);
    case "REQUEST_DELETED":
      return t.requestDeleted(actor, subject);
    case "REQUEST_COMMENT":
      return t.requestComment(actor, subject);
    case "PAYMENT_MISSING":
      return t.paymentMissing(subject);
  }
}
