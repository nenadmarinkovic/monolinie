import type { InvoiceStatus, MilestoneStatus, ProjectStatus, ProjectType, RequestPriority, RequestStatus } from "@/generated/prisma/enums";
import { DATE_LOCALE, type Lang } from "@/lib/i18n";
import { LABELS } from "@/text/labels";

export const STATUS_TONE: Record<ProjectStatus, string> = {
  REQUESTED: "[--tone:#8b90a0]",
  PROPOSAL: "[--tone:#a56bd0]",
  ACTIVE: "[--tone:#57a33d]",
  REVIEW: "[--tone:#5b84f1]",
  COMPLETED: "[--tone:var(--ink)]",
  PAUSED: "[--tone:#e5754f]",
};

export const REQUEST_TONE: Record<RequestStatus, string> = {
  OPEN: STATUS_TONE.REVIEW,
  IN_PROGRESS: STATUS_TONE.ACTIVE,
  DONE: STATUS_TONE.REQUESTED,
};

export const CLIENT_REASONS = ["NOT_NEEDED", "MISTAKE", "ELSEWHERE", "LATER"] as const;
export const STUDIO_REASONS = ["MISTAKE", "DUPLICATE", "CANCELLED", "NOT_FIT"] as const;
export type DeleteReason = (typeof CLIENT_REASONS)[number] | (typeof STUDIO_REASONS)[number];

export const PRIORITY_TONE: Record<RequestPriority, string> = {
  LOW: STATUS_TONE.REQUESTED,
  NORMAL: STATUS_TONE.REVIEW,
  HIGH: "[--tone:var(--delete)]",
};

export const INVOICE_TONE: Record<InvoiceStatus, string> = {
  OPEN: STATUS_TONE.REVIEW,
  PAID: STATUS_TONE.ACTIVE,
};

export function typeLabel({ type, typeOther }: { type: ProjectType; typeOther: string | null }, lang: Lang) {
  return type === "OTHER" && typeOther ? typeOther : LABELS[lang].type[type];
}

export function typeOptions(lang: Lang) {
  return Object.entries(LABELS[lang].type).map(([value, label]) => ({ value, label }));
}

export function formatDate(date: Date, lang: Lang): string;
export function formatDate(date: Date | null | undefined, lang: Lang): string | null;
export function formatDate(date: Date | null | undefined, lang: Lang) {
  return date ? new Intl.DateTimeFormat(DATE_LOCALE[lang], { day: "numeric", month: "short", year: "numeric" }).format(date) : null;
}

export function toDay(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : null;
}

export function parseDay(value: unknown) {
  if (!value) return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || toDay(date) !== value ? undefined : date;
}

export function progress(milestones: { status: MilestoneStatus }[]) {
  const total = milestones.length;
  const done = milestones.filter((m) => m.status === "DONE").length;
  return { done, total, percent: total ? Math.round((done / total) * 100) : 0 };
}

export const PREVIEW_DOMAIN = "monolinie.com";

export function previewHost(preview: string) {
  return `${preview}.${PREVIEW_DOMAIN}`;
}

export const CLIENT_EDITABLE: ProjectStatus[] = ["REQUESTED", "PROPOSAL"];

export function acceptsRequests(status: ProjectStatus) {
  return !CLIENT_EDITABLE.includes(status);
}

export function canEditProject(user: { id: string; role: "CLIENT" | "ADMIN" }, project: { clientId: string; status: ProjectStatus }) {
  if (user.role === "ADMIN") return true;
  return project.clientId === user.id && CLIENT_EDITABLE.includes(project.status);
}
