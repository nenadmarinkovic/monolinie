import type { InvoiceStatus, MilestoneStatus, ProjectStatus, ProjectType, RequestStatus } from "@/generated/prisma/enums";

export const STATUS: Record<ProjectStatus, { label: string; tone: string }> = {
  REQUESTED: { label: "Requested", tone: "[--tone:#8b90a0]" },
  PROPOSAL: { label: "Proposal", tone: "[--tone:#a56bd0]" },
  ACTIVE: { label: "In progress", tone: "[--tone:#57a33d]" },
  REVIEW: { label: "In review", tone: "[--tone:#5b84f1]" },
  COMPLETED: { label: "Completed", tone: "[--tone:var(--ink)]" },
  PAUSED: { label: "Paused", tone: "[--tone:#e5754f]" },
};

export const TYPE: Record<ProjectType, string> = {
  WEBSITE: "Website",
  SHOP: "Online shop",
  PLATFORM: "Platform",
  AUTOMATION: "Automation & AI",
  OTHER: "Other",
};

export function typeLabel({ type, typeOther }: { type: ProjectType; typeOther: string | null }) {
  return type === "OTHER" && typeOther ? typeOther : TYPE[type];
}

export const MILESTONE: Record<MilestoneStatus, string> = {
  UPCOMING: "Upcoming",
  IN_PROGRESS: "In progress",
  DONE: "Done",
};

export const REQUEST: Record<RequestStatus, { label: string; tone: string }> = {
  OPEN: { label: "Open", tone: STATUS.REVIEW.tone },
  IN_PROGRESS: { label: "In progress", tone: STATUS.ACTIVE.tone },
  DONE: { label: "Done", tone: STATUS.REQUESTED.tone },
};

export const INVOICE: Record<InvoiceStatus, { label: string; tone: string }> = {
  OPEN: { label: "Open", tone: STATUS.REVIEW.tone },
  PAID: { label: "Paid", tone: STATUS.ACTIVE.tone },
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatDate(date: Date | null | undefined) {
  return date ? dateFormat.format(date) : null;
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

export function canEditProject(user: { id: string; role: "CLIENT" | "ADMIN" }, project: { clientId: string; status: ProjectStatus }) {
  if (user.role === "ADMIN") return true;
  return project.clientId === user.id && CLIENT_EDITABLE.includes(project.status);
}
